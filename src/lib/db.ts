import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Task, UserPref, PlannedEvent, PendingAction } from '../types/domain';
import { EventLog } from './eventLogging';

interface TodoAutoDB extends DBSchema {
  tasks: {
    key: string;
    value: Task;
    indexes: { 'by-status': string };
  };
  userPrefs: {
    key: string;
    value: UserPref;
  };
  plannedEvents: {
    key: string;
    value: PlannedEvent;
    indexes: { 'by-task': string; 'by-status': string };
  };
  pendingActions: {
    key: string;
    value: PendingAction;
  };
  eventLogs: {
    key: string;
    value: EventLog;
  };
  meta: {
    key: string;
    value: any;
  };
}

const DB_NAME = 'TodoAutoDB';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<TodoAutoDB> | null = null;

export async function initDB(): Promise<IDBPDatabase<TodoAutoDB>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<TodoAutoDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('by-status', 'status');
      }

      if (!db.objectStoreNames.contains('userPrefs')) {
        db.createObjectStore('userPrefs', { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains('plannedEvents')) {
        const plannedStore = db.createObjectStore('plannedEvents', { keyPath: 'id' });
        plannedStore.createIndex('by-task', 'taskId');
        plannedStore.createIndex('by-status', 'status');
      }

      if (!db.objectStoreNames.contains('pendingActions')) {
        db.createObjectStore('pendingActions', { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains('eventLogs')) {
        db.createObjectStore('eventLogs', { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    },
  });

  return dbInstance;
}

export async function getDB(): Promise<IDBPDatabase<TodoAutoDB>> {
  if (!dbInstance) {
    return await initDB();
  }
  return dbInstance;
}

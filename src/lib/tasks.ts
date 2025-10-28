import { Task, TaskStatus } from '../types/domain';
import { getDB } from './db';

export async function createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
  const db = await getDB();
  const now = new Date().toISOString();
  
  const newTask: Task = {
    ...task,
    id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  await db.add('tasks', newTask);
  return newTask;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task> {
  const db = await getDB();
  const existing = await db.get('tasks', id);
  
  if (!existing) {
    throw new Error(`Task with id ${id} not found`);
  }

  const updated: Task = {
    ...existing,
    ...updates,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  await db.put('tasks', updated);
  return updated;
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('tasks', id);
}

export async function getTask(id: string): Promise<Task | undefined> {
  const db = await getDB();
  return await db.get('tasks', id);
}

export async function listTasks(status?: TaskStatus): Promise<Task[]> {
  const db = await getDB();
  
  if (status) {
    return await db.getAllFromIndex('tasks', 'by-status', status);
  }
  
  return await db.getAll('tasks');
}

export async function listPendingTasks(): Promise<Task[]> {
  return await listTasks('pending');
}

export async function listScheduledTasks(): Promise<Task[]> {
  return await listTasks('scheduled');
}

export async function listDoneTasks(): Promise<Task[]> {
  return await listTasks('done');
}

export async function listDeferredTasks(): Promise<Task[]> {
  return await listTasks('deferred');
}

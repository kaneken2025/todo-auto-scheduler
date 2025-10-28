import { PlannedEvent } from '../types/domain';
import { getUserPref } from './userPrefs';
import { getDB } from './db';

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission;
  }

  return Notification.permission;
}

export function showNotification(title: string, options?: NotificationOptions): Notification | null {
  if (Notification.permission === 'granted') {
    return new Notification(title, options);
  }
  return null;
}

export async function scheduleNotifications(plannedEvents: PlannedEvent[]): Promise<void> {
  const userPref = await getUserPref();
  const notificationMinutes = userPref.notificationMinutes;

  clearAllNotificationTimers();

  for (const plannedEvent of plannedEvents) {
    if (plannedEvent.status !== 'scheduled') {
      continue;
    }

    const startTime = new Date(plannedEvent.startTime);
    const now = new Date();

    const notificationTime = new Date(startTime.getTime() - notificationMinutes * 60 * 1000);
    const timeUntilNotification = notificationTime.getTime() - now.getTime();

    if (timeUntilNotification > 0) {
      const timerId = window.setTimeout(() => {
        showAdvanceNotification(plannedEvent, notificationMinutes);
      }, timeUntilNotification);

      notificationTimers.set(plannedEvent.id, timerId);
    }

    const timeUntilStart = startTime.getTime() - now.getTime();
    if (timeUntilStart > 0) {
      const startTimerId = window.setTimeout(() => {
        showStartNotification(plannedEvent);
      }, timeUntilStart);

      notificationTimers.set(`${plannedEvent.id}_start`, startTimerId);
    }
  }
}

function showAdvanceNotification(plannedEvent: PlannedEvent, minutesBefore: number): void {
  const db = getDB();
  
  db.then(async (database) => {
    const task = await database.get('tasks', plannedEvent.taskId);
    if (!task) return;

    showNotification(`${minutesBefore}分後: ${task.title}`, {
      body: `開始時刻: ${new Date(plannedEvent.startTime).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}`,
      icon: '/icon.png',
      tag: plannedEvent.id,
    });
  });
}

function showStartNotification(plannedEvent: PlannedEvent): void {
  const db = getDB();
  
  db.then(async (database) => {
    const task = await database.get('tasks', plannedEvent.taskId);
    if (!task) return;

    const notification = showNotification(`開始: ${task.title}`, {
      body: 'タスクを開始してください',
      icon: '/icon.png',
      tag: `${plannedEvent.id}_start`,
      requireInteraction: true,
    });

    if (notification) {
      notification.onclick = () => {
        window.focus();
        window.location.hash = `#task-${plannedEvent.id}`;
      };
    }
  });
}

const notificationTimers = new Map<string, number>();

function clearAllNotificationTimers(): void {
  for (const timerId of notificationTimers.values()) {
    window.clearTimeout(timerId);
  }
  notificationTimers.clear();
}

export async function checkUnviewedTasks(): Promise<void> {
  const db = await getDB();
  const plannedEvents = await db.getAll('plannedEvents');
  const now = new Date();

  for (const plannedEvent of plannedEvents) {
    if (plannedEvent.status !== 'scheduled') {
      continue;
    }

    const startTime = new Date(plannedEvent.startTime);
    
    if (startTime < now) {
      const { moveTaskToTomorrow } = await import('./actions/cardActions');
      const { useAppStore } = await import('../store/appStore');
      const store = useAppStore.getState();
      
      if (store.auth.accessToken) {
        await moveTaskToTomorrow(store.auth.accessToken, plannedEvent);
      }
    }
  }
}

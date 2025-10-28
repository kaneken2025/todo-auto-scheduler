import { PlannedEvent, Task } from '../../types/domain';
import { getDB } from '../db';
import { deleteEvent, updateEvent } from '../googleCalendar';
import { updateTask } from '../tasks';
import { rescanScheduler } from '../scheduler/orchestrator';

export interface DeferredTaskWithDetails {
  plannedEvent: PlannedEvent;
  task: Task;
}

export async function fetchDeferredTasks(): Promise<DeferredTaskWithDetails[]> {
  const db = await getDB();
  const plannedEvents = await db.getAll('plannedEvents');
  
  const deferredEvents = plannedEvents.filter((pe) => pe.status === 'deferred');
  
  const deferredTasksWithDetails: DeferredTaskWithDetails[] = [];
  
  for (const plannedEvent of deferredEvents) {
    const task = await db.get('tasks', plannedEvent.taskId);
    if (task) {
      deferredTasksWithDetails.push({
        plannedEvent,
        task,
      });
    }
  }
  
  return deferredTasksWithDetails;
}

export async function approveTask(
  _accessToken: string,
  plannedEvent: PlannedEvent
): Promise<void> {
  const db = await getDB();
  
  await db.put('plannedEvents', {
    ...plannedEvent,
    status: 'scheduled',
    updatedAt: new Date().toISOString(),
  });
  
  await updateTask(plannedEvent.taskId, { status: 'scheduled' });
}

export async function approveAllTasks(
  accessToken: string,
  deferredTasks: DeferredTaskWithDetails[]
): Promise<void> {
  for (const { plannedEvent } of deferredTasks) {
    await approveTask(accessToken, plannedEvent);
  }
}

export async function reproposeTask(
  accessToken: string,
  plannedEvent: PlannedEvent
): Promise<void> {
  const db = await getDB();
  
  await deleteEvent(accessToken, plannedEvent.calendarId, plannedEvent.eventId);
  
  await db.delete('plannedEvents', plannedEvent.id);
  
  await updateTask(plannedEvent.taskId, { status: 'pending' });
}

export async function reproposeAllTasks(
  accessToken: string,
  deferredTasks: DeferredTaskWithDetails[]
): Promise<void> {
  for (const { plannedEvent } of deferredTasks) {
    await reproposeTask(accessToken, plannedEvent);
  }
  
  await rescanScheduler(accessToken);
}

export async function discardTask(
  accessToken: string,
  plannedEvent: PlannedEvent
): Promise<void> {
  const db = await getDB();
  
  await deleteEvent(accessToken, plannedEvent.calendarId, plannedEvent.eventId);
  
  await db.delete('plannedEvents', plannedEvent.id);
  
  await updateTask(plannedEvent.taskId, { status: 'canceled' });
}

export async function proposeAlternativeTime(
  accessToken: string,
  plannedEvent: PlannedEvent,
  newStartTime: Date,
  newEndTime: Date
): Promise<void> {
  const db = await getDB();
  
  await updateEvent(accessToken, plannedEvent.calendarId, plannedEvent.eventId, {
    start: { dateTime: newStartTime.toISOString() },
    end: { dateTime: newEndTime.toISOString() },
  });
  
  await db.put('plannedEvents', {
    ...plannedEvent,
    startTime: newStartTime.toISOString(),
    endTime: newEndTime.toISOString(),
    status: 'scheduled',
    updatedAt: new Date().toISOString(),
  });
  
  await updateTask(plannedEvent.taskId, { status: 'scheduled' });
}

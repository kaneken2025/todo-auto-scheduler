import { PlannedEvent } from '../../types/domain';
import { updateEvent, deleteEvent } from '../googleCalendar';
import { updateTask } from '../tasks';
import { getDB } from '../db';

export async function markTaskAsDone(
  accessToken: string,
  plannedEvent: PlannedEvent
): Promise<void> {
  const db = await getDB();
  
  await updateEvent(accessToken, plannedEvent.calendarId, plannedEvent.eventId, {
    summary: `✅ ${(await getEventSummary(accessToken, plannedEvent))}`,
  });

  await updateTask(plannedEvent.taskId, { status: 'done' });

  await db.put('plannedEvents', {
    ...plannedEvent,
    status: 'done',
    updatedAt: new Date().toISOString(),
  });
}

export async function snoozeTask(
  accessToken: string,
  plannedEvent: PlannedEvent,
  minutesToSnooze: number
): Promise<void> {
  const db = await getDB();
  
  const currentStart = new Date(plannedEvent.startTime);
  const currentEnd = new Date(plannedEvent.endTime);
  
  const newStart = new Date(currentStart.getTime() + minutesToSnooze * 60 * 1000);
  const newEnd = new Date(currentEnd.getTime() + minutesToSnooze * 60 * 1000);

  await updateEvent(accessToken, plannedEvent.calendarId, plannedEvent.eventId, {
    start: { dateTime: newStart.toISOString() },
    end: { dateTime: newEnd.toISOString() },
  });

  await db.put('plannedEvents', {
    ...plannedEvent,
    startTime: newStart.toISOString(),
    endTime: newEnd.toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

export async function cancelTask(
  accessToken: string,
  plannedEvent: PlannedEvent
): Promise<void> {
  const db = await getDB();

  await deleteEvent(accessToken, plannedEvent.calendarId, plannedEvent.eventId);

  await updateTask(plannedEvent.taskId, { status: 'canceled' });

  await db.put('plannedEvents', {
    ...plannedEvent,
    status: 'canceled',
    updatedAt: new Date().toISOString(),
  });
}

export async function moveTaskToTomorrow(
  accessToken: string,
  plannedEvent: PlannedEvent
): Promise<void> {
  const db = await getDB();

  await deleteEvent(accessToken, plannedEvent.calendarId, plannedEvent.eventId);

  await updateTask(plannedEvent.taskId, { status: 'deferred' });

  await db.put('plannedEvents', {
    ...plannedEvent,
    status: 'deferred',
    updatedAt: new Date().toISOString(),
  });
}

async function getEventSummary(
  accessToken: string,
  plannedEvent: PlannedEvent
): Promise<string> {
  const { fetchEvents } = await import('../googleCalendar');
  const events = await fetchEvents(
    accessToken,
    plannedEvent.calendarId,
    plannedEvent.startTime,
    plannedEvent.endTime
  );
  
  const event = events.find((e) => e.id === plannedEvent.eventId);
  return event?.summary || 'Task';
}

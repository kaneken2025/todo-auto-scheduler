import { CalendarEvent, PlannedEvent } from '../../types/domain';

export interface Collision {
  plannedEvent: PlannedEvent;
  primaryEvent: CalendarEvent;
  overlapMinutes: number;
}

export function detectCollisions(
  plannedEvents: PlannedEvent[],
  primaryEvents: CalendarEvent[]
): Collision[] {
  const collisions: Collision[] = [];

  for (const plannedEvent of plannedEvents) {
    if (plannedEvent.status !== 'scheduled') {
      continue;
    }

    const plannedStart = new Date(plannedEvent.startTime);
    const plannedEnd = new Date(plannedEvent.endTime);

    for (const primaryEvent of primaryEvents) {
      if (primaryEvent.start.date) {
        continue;
      }

      if (!primaryEvent.start.dateTime || !primaryEvent.end.dateTime) {
        continue;
      }

      const primaryStart = new Date(primaryEvent.start.dateTime);
      const primaryEnd = new Date(primaryEvent.end.dateTime);

      const overlapStart = new Date(Math.max(plannedStart.getTime(), primaryStart.getTime()));
      const overlapEnd = new Date(Math.min(plannedEnd.getTime(), primaryEnd.getTime()));

      if (overlapStart < overlapEnd) {
        const overlapMinutes = (overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60);
        
        collisions.push({
          plannedEvent,
          primaryEvent,
          overlapMinutes,
        });
      }
    }
  }

  return collisions;
}

export async function pushBackTask(
  accessToken: string,
  plannedEvent: PlannedEvent,
  minutesToPushBack: number
): Promise<void> {
  const { updateEvent } = await import('../googleCalendar');
  const { getDB } = await import('../db');
  
  const db = await getDB();
  
  const currentStart = new Date(plannedEvent.startTime);
  const currentEnd = new Date(plannedEvent.endTime);
  
  const newStart = new Date(currentStart.getTime() + minutesToPushBack * 60 * 1000);
  const newEnd = new Date(currentEnd.getTime() + minutesToPushBack * 60 * 1000);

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

export async function handleCollisions(
  accessToken: string,
  collisions: Collision[]
): Promise<void> {
  const { moveTaskToTomorrow } = await import('./cardActions');

  for (const collision of collisions) {
    const primaryEnd = new Date(collision.primaryEvent.end.dateTime!);
    const plannedStart = new Date(collision.plannedEvent.startTime);
    
    const minutesToPushBack = Math.ceil((primaryEnd.getTime() - plannedStart.getTime()) / (1000 * 60));

    if (minutesToPushBack <= 15) {
      await pushBackTask(accessToken, collision.plannedEvent, minutesToPushBack);
    } else {
      await moveTaskToTomorrow(accessToken, collision.plannedEvent);
    }
  }
}

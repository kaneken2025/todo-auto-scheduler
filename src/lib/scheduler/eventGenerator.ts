import { Task, PlannedEvent } from '../../types/domain';
import { TaskAssignment } from './placement';
import { insertEvent } from '../googleCalendar';
import { getDB } from '../db';

export function formatEventTitle(task: Task): string {
  const priorityStars = '★'.repeat(task.priority);
  const tags = task.tags.length > 0 ? `[${task.tags.join(', ')}]` : '';
  const duration = `${task.targetMinutes}m`;
  
  return `[${priorityStars}]${tags} ${task.title} ${duration}`.trim();
}

export function createEventDescription(task: Task): string {
  const meta = {
    taskId: task.id,
    priority: task.priority,
    tags: task.tags,
    targetMinutes: task.targetMinutes,
    deadline: task.deadline,
    memo: task.memo,
  };
  
  return JSON.stringify(meta, null, 2);
}

export async function insertTaskEvent(
  accessToken: string,
  calendarId: string,
  task: Task,
  assignment: TaskAssignment
): Promise<string> {
  const event = {
    summary: formatEventTitle(task),
    description: createEventDescription(task),
    start: {
      dateTime: assignment.slot.start.toISOString(),
    },
    end: {
      dateTime: assignment.slot.end.toISOString(),
    },
  };

  const createdEvent = await insertEvent(accessToken, calendarId, event);
  return createdEvent.id;
}

export async function insertMultipleTaskEvents(
  accessToken: string,
  calendarId: string,
  assignments: TaskAssignment[]
): Promise<PlannedEvent[]> {
  const plannedEvents: PlannedEvent[] = [];

  for (const assignment of assignments) {
    try {
      const eventId = await insertTaskEvent(accessToken, calendarId, assignment.task, assignment);
      
      const now = new Date().toISOString();
      const plannedEvent: PlannedEvent = {
        id: `planned_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        taskId: assignment.task.id,
        eventId,
        calendarId,
        startTime: assignment.slot.start.toISOString(),
        endTime: assignment.slot.end.toISOString(),
        status: 'scheduled',
        createdAt: now,
        updatedAt: now,
      };

      plannedEvents.push(plannedEvent);
    } catch (err) {
      console.error(`Failed to insert event for task ${assignment.task.id}:`, err);
    }
  }

  return plannedEvents;
}

export async function savePlannedEventsToDb(plannedEvents: PlannedEvent[]): Promise<void> {
  const db = await getDB();
  
  for (const plannedEvent of plannedEvents) {
    await db.put('plannedEvents', plannedEvent);
  }
}

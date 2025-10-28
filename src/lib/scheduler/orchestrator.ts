import { getUserPref } from '../userPrefs';
import { listPendingTasks } from '../tasks';
import { fetchPrimaryEvents, fetchTodoAutoEvents } from '../calendarSync';
import { planAssignments } from './placement';
import { insertMultipleTaskEvents, savePlannedEventsToDb } from './eventGenerator';
import { getDB } from '../db';

export async function runScheduler(accessToken: string): Promise<void> {
  const userPref = await getUserPref();
  const pendingTasks = await listPendingTasks();
  
  if (pendingTasks.length === 0) {
    console.log('No pending tasks to schedule');
    return;
  }

  const primaryEvents = await fetchPrimaryEvents(accessToken);
  
  const today = new Date();
  const dayOfWeek = today.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() as keyof typeof userPref.workHours;
  const workRange = userPref.workHours[dayOfWeek];
  
  if (!workRange) {
    console.log('No work hours configured for today');
    return;
  }

  const assignments = planAssignments(pendingTasks, primaryEvents, workRange, today);
  
  if (assignments.length === 0) {
    console.log('No suitable slots found for tasks');
    return;
  }

  const db = await getDB();
  const meta = await db.get('meta', 'calendarIds');
  
  if (!meta || !meta.value) {
    throw new Error('Calendar IDs not found');
  }

  const { todoAuto } = meta.value;

  const plannedEvents = await insertMultipleTaskEvents(accessToken, todoAuto, assignments);
  
  await savePlannedEventsToDb(plannedEvents);
  
  for (const assignment of assignments) {
    const { updateTask } = await import('../tasks');
    await updateTask(assignment.task.id, { status: 'scheduled' });
  }

  console.log(`Scheduled ${assignments.length} tasks`);
}

export async function rescanScheduler(accessToken: string): Promise<void> {
  const existingEvents = await fetchTodoAutoEvents(accessToken);
  
  const db = await getDB();
  const allPlannedEvents = await db.getAll('plannedEvents');
  
  const existingEventIds = new Set(existingEvents.map(e => e.id));
  
  for (const plannedEvent of allPlannedEvents) {
    if (!existingEventIds.has(plannedEvent.eventId)) {
      await db.delete('plannedEvents', plannedEvent.id);
    }
  }

  await runScheduler(accessToken);
}

import { getDB } from './db';

export interface EventLog {
  id: string;
  eventType: 'task_created' | 'task_completed' | 'task_snoozed' | 'task_canceled' | 'task_deferred' | 'deadline_met' | 'deadline_missed';
  taskId: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export async function logEvent(
  eventType: EventLog['eventType'],
  taskId: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const db = await getDB();
  
  const eventLog: EventLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    eventType,
    taskId,
    timestamp: new Date().toISOString(),
    metadata,
  };
  
  await db.add('eventLogs', eventLog);
}

export async function getEventLogs(
  startDate?: Date,
  endDate?: Date
): Promise<EventLog[]> {
  const db = await getDB();
  const allLogs = await db.getAll('eventLogs');
  
  if (!startDate && !endDate) {
    return allLogs;
  }
  
  return allLogs.filter((log) => {
    const logDate = new Date(log.timestamp);
    if (startDate && logDate < startDate) return false;
    if (endDate && logDate > endDate) return false;
    return true;
  });
}

export interface MetricsSummary {
  totalTasksCreated: number;
  totalTasksCompleted: number;
  totalTasksSnoozed: number;
  totalTasksCanceled: number;
  totalTasksDeferred: number;
  deadlinesMet: number;
  deadlinesMissed: number;
  completionRate: number;
  deadlineComplianceRate: number;
}

export async function calculateMetrics(
  startDate?: Date,
  endDate?: Date
): Promise<MetricsSummary> {
  const logs = await getEventLogs(startDate, endDate);
  
  const metrics: MetricsSummary = {
    totalTasksCreated: 0,
    totalTasksCompleted: 0,
    totalTasksSnoozed: 0,
    totalTasksCanceled: 0,
    totalTasksDeferred: 0,
    deadlinesMet: 0,
    deadlinesMissed: 0,
    completionRate: 0,
    deadlineComplianceRate: 0,
  };
  
  for (const log of logs) {
    switch (log.eventType) {
      case 'task_created':
        metrics.totalTasksCreated++;
        break;
      case 'task_completed':
        metrics.totalTasksCompleted++;
        break;
      case 'task_snoozed':
        metrics.totalTasksSnoozed++;
        break;
      case 'task_canceled':
        metrics.totalTasksCanceled++;
        break;
      case 'task_deferred':
        metrics.totalTasksDeferred++;
        break;
      case 'deadline_met':
        metrics.deadlinesMet++;
        break;
      case 'deadline_missed':
        metrics.deadlinesMissed++;
        break;
    }
  }
  
  if (metrics.totalTasksCreated > 0) {
    metrics.completionRate = (metrics.totalTasksCompleted / metrics.totalTasksCreated) * 100;
  }
  
  const totalDeadlines = metrics.deadlinesMet + metrics.deadlinesMissed;
  if (totalDeadlines > 0) {
    metrics.deadlineComplianceRate = (metrics.deadlinesMet / totalDeadlines) * 100;
  }
  
  return metrics;
}

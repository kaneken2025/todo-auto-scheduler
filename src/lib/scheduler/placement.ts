import { Task, CalendarEvent, WorkHours } from '../../types/domain';
import { detectFreeSlots, findSlotsForTask, FreeSlot } from './freeSlots';
import { scoreAndSortSlots } from './scoring';

export interface TaskAssignment {
  task: Task;
  slot: FreeSlot;
  score: number;
}

export function planAssignments(
  tasks: Task[],
  primaryEvents: CalendarEvent[],
  workRange: WorkHours,
  targetDate: Date
): TaskAssignment[] {
  const assignments: TaskAssignment[] = [];
  
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.deadline && b.deadline) {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return b.priority - a.priority;
  });

  const occupiedSlots: Array<{ start: Date; end: Date }> = [];

  for (const task of sortedTasks) {
    const allFreeSlots = detectFreeSlots(targetDate, workRange, primaryEvents);
    
    const availableSlots = allFreeSlots.filter((slot) => {
      for (const occupied of occupiedSlots) {
        if (
          (slot.start >= occupied.start && slot.start < occupied.end) ||
          (slot.end > occupied.start && slot.end <= occupied.end) ||
          (slot.start <= occupied.start && slot.end >= occupied.end)
        ) {
          return false;
        }
      }
      return true;
    });

    const suitableSlots = findSlotsForTask(availableSlots, task.targetMinutes);
    
    if (suitableSlots.length === 0) {
      continue;
    }

    const scoredSlots = scoreAndSortSlots(task, suitableSlots, workRange);
    
    if (scoredSlots.length > 0) {
      const bestSlot = scoredSlots[0];
      
      const taskEnd = new Date(bestSlot.slot.start.getTime() + task.targetMinutes * 60 * 1000);
      
      assignments.push({
        task,
        slot: {
          start: bestSlot.slot.start,
          end: taskEnd,
          durationMinutes: task.targetMinutes,
        },
        score: bestSlot.score,
      });

      occupiedSlots.push({
        start: bestSlot.slot.start,
        end: taskEnd,
      });
    }
  }

  return assignments;
}

export function planMultipleDays(
  tasks: Task[],
  primaryEventsByDay: Map<string, CalendarEvent[]>,
  workRangeByDay: Map<string, WorkHours>,
  startDate: Date,
  numDays: number
): Map<string, TaskAssignment[]> {
  const assignmentsByDay = new Map<string, TaskAssignment[]>();
  const remainingTasks = [...tasks];

  for (let i = 0; i < numDays; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + i);
    const dateKey = currentDate.toISOString().split('T')[0];

    const primaryEvents = primaryEventsByDay.get(dateKey) || [];
    const workRange = workRangeByDay.get(dateKey);

    if (!workRange) {
      continue;
    }

    const assignments = planAssignments(remainingTasks, primaryEvents, workRange, currentDate);
    assignmentsByDay.set(dateKey, assignments);

    for (const assignment of assignments) {
      const index = remainingTasks.findIndex((t) => t.id === assignment.task.id);
      if (index !== -1) {
        remainingTasks.splice(index, 1);
      }
    }
  }

  return assignmentsByDay;
}

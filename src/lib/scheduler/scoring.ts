import { Task, WorkHours } from '../../types/domain';
import { FreeSlot } from './freeSlots';

export interface ScoredSlot {
  slot: FreeSlot;
  score: number;
}

export function scoreTaskSlot(
  task: Task,
  slot: FreeSlot,
  workRange: WorkHours
): number {
  let score = 0;

  score += task.priority * 20;

  if (task.deadline) {
    const deadline = new Date(task.deadline);
    const slotStart = slot.start;
    const hoursUntilDeadline = (deadline.getTime() - slotStart.getTime()) / (1000 * 60 * 60);
    
    if (hoursUntilDeadline < 24) {
      score += 50;
    } else if (hoursUntilDeadline < 48) {
      score += 30;
    } else if (hoursUntilDeadline < 72) {
      score += 10;
    }
    
    if (slotStart > deadline) {
      score -= 100;
    }
  }

  const slotHour = slot.start.getHours();
  const slotMinute = slot.start.getMinutes();
  const slotTimeInMinutes = slotHour * 60 + slotMinute;
  
  const [workStartHour, workStartMinute] = workRange.start.split(':').map(Number);
  const workStartInMinutes = workStartHour * 60 + workStartMinute;
  
  const [workEndHour, workEndMinute] = workRange.end.split(':').map(Number);
  const workEndInMinutes = workEndHour * 60 + workEndMinute;
  
  const workDuration = workEndInMinutes - workStartInMinutes;
  const slotPositionRatio = (slotTimeInMinutes - workStartInMinutes) / workDuration;
  
  if (slotPositionRatio >= 0.3 && slotPositionRatio <= 0.7) {
    score += 15;
  } else if (slotPositionRatio < 0.2 || slotPositionRatio > 0.8) {
    score -= 5;
  }

  if (task.tags.includes('習慣') || task.tags.includes('habit')) {
    const preferredHour = 9;
    const hourDiff = Math.abs(slotHour - preferredHour);
    if (hourDiff <= 1) {
      score += 20;
    } else if (hourDiff <= 3) {
      score += 10;
    }
  }

  const slotExtraMinutes = slot.durationMinutes - task.targetMinutes;
  if (slotExtraMinutes >= 0 && slotExtraMinutes <= 30) {
    score += 10;
  } else if (slotExtraMinutes > 30) {
    score += 5;
  }

  return score;
}

export function scoreAndSortSlots(
  task: Task,
  slots: FreeSlot[],
  workRange: WorkHours
): ScoredSlot[] {
  const scoredSlots = slots.map((slot) => ({
    slot,
    score: scoreTaskSlot(task, slot, workRange),
  }));

  scoredSlots.sort((a, b) => b.score - a.score);

  return scoredSlots;
}

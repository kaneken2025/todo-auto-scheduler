import { CalendarEvent, WorkHours } from '../../types/domain';

export interface FreeSlot {
  start: Date;
  end: Date;
  durationMinutes: number;
}

export function detectFreeSlots(
  day: Date,
  workRange: WorkHours,
  events: CalendarEvent[]
): FreeSlot[] {
  const freeSlots: FreeSlot[] = [];
  
  const dayStart = new Date(day);
  const [startHour, startMinute] = workRange.start.split(':').map(Number);
  dayStart.setHours(startHour, startMinute, 0, 0);
  
  const dayEnd = new Date(day);
  const [endHour, endMinute] = workRange.end.split(':').map(Number);
  dayEnd.setHours(endHour, endMinute, 0, 0);
  
  const busyPeriods: Array<{ start: Date; end: Date }> = [];
  
  for (const event of events) {
    if (event.start.date) {
      continue;
    }
    
    if (!event.start.dateTime || !event.end.dateTime) {
      continue;
    }
    
    const eventStart = new Date(event.start.dateTime);
    const eventEnd = new Date(event.end.dateTime);
    
    if (eventEnd <= dayStart || eventStart >= dayEnd) {
      continue;
    }
    
    const clampedStart = eventStart < dayStart ? dayStart : eventStart;
    const clampedEnd = eventEnd > dayEnd ? dayEnd : eventEnd;
    
    busyPeriods.push({ start: clampedStart, end: clampedEnd });
  }
  
  busyPeriods.sort((a, b) => a.start.getTime() - b.start.getTime());
  
  const mergedBusyPeriods: Array<{ start: Date; end: Date }> = [];
  for (const period of busyPeriods) {
    if (mergedBusyPeriods.length === 0) {
      mergedBusyPeriods.push(period);
    } else {
      const last = mergedBusyPeriods[mergedBusyPeriods.length - 1];
      if (period.start <= last.end) {
        last.end = new Date(Math.max(last.end.getTime(), period.end.getTime()));
      } else {
        mergedBusyPeriods.push(period);
      }
    }
  }
  
  let currentTime = dayStart;
  
  for (const busyPeriod of mergedBusyPeriods) {
    if (currentTime < busyPeriod.start) {
      const durationMinutes = (busyPeriod.start.getTime() - currentTime.getTime()) / (1000 * 60);
      if (durationMinutes >= 5) {
        freeSlots.push({
          start: new Date(currentTime),
          end: new Date(busyPeriod.start),
          durationMinutes,
        });
      }
    }
    currentTime = new Date(Math.max(currentTime.getTime(), busyPeriod.end.getTime()));
  }
  
  if (currentTime < dayEnd) {
    const durationMinutes = (dayEnd.getTime() - currentTime.getTime()) / (1000 * 60);
    if (durationMinutes >= 5) {
      freeSlots.push({
        start: new Date(currentTime),
        end: new Date(dayEnd),
        durationMinutes,
      });
    }
  }
  
  return freeSlots;
}

export function findSlotsForTask(
  freeSlots: FreeSlot[],
  targetMinutes: number
): FreeSlot[] {
  return freeSlots.filter((slot) => slot.durationMinutes >= targetMinutes);
}

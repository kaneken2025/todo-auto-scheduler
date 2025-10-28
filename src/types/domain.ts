export type Priority = 1 | 2 | 3 | 4 | 5;

export type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly';

export interface RepeatRule {
  type: RepeatType;
  interval?: number;
  daysOfWeek?: number[];
  endDate?: string;
}

export type TaskStatus = 'pending' | 'scheduled' | 'done' | 'canceled' | 'deferred';

export interface Task {
  id: string;
  title: string;
  tags: string[];
  priority: Priority;
  targetMinutes: number;
  deadline?: string;
  repeat?: RepeatRule;
  memo?: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface WorkHours {
  start: string;
  end: string;
}

export interface UserPref {
  id: string;
  workHours: {
    monday: WorkHours;
    tuesday: WorkHours;
    wednesday: WorkHours;
    thursday: WorkHours;
    friday: WorkHours;
    saturday?: WorkHours;
    sunday?: WorkHours;
  };
  notificationMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export type PlannedEventStatus = 'scheduled' | 'done' | 'canceled' | 'deferred';

export interface PlannedEvent {
  id: string;
  taskId: string;
  eventId: string;
  calendarId: string;
  startTime: string;
  endTime: string;
  status: PlannedEventStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PendingAction {
  id: string;
  type: 'insert' | 'update' | 'delete';
  eventId?: string;
  data: any;
  retryCount: number;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
  };
  status?: string;
}

export interface CalendarIds {
  primary: string;
  todoAuto: string;
}

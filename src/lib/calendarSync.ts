import { fetchEvents } from './googleCalendar';
import { CalendarEvent } from '../types/domain';
import { getDB } from './db';

export async function fetchPrimaryEvents(accessToken: string): Promise<CalendarEvent[]> {
  const db = await getDB();
  const meta = await db.get('meta', 'calendarIds');
  
  if (!meta || !meta.value) {
    throw new Error('Calendar IDs not found');
  }

  const { primary } = meta.value;
  
  const now = new Date();
  const timeMin = now.toISOString();
  
  const twoDaysLater = new Date(now);
  twoDaysLater.setDate(twoDaysLater.getDate() + 2);
  twoDaysLater.setHours(23, 59, 59, 999);
  const timeMax = twoDaysLater.toISOString();

  const events = await fetchEvents(accessToken, primary, timeMin, timeMax);
  return events;
}

export async function fetchTodoAutoEvents(accessToken: string): Promise<CalendarEvent[]> {
  const db = await getDB();
  const meta = await db.get('meta', 'calendarIds');
  
  if (!meta || !meta.value) {
    throw new Error('Calendar IDs not found');
  }

  const { todoAuto } = meta.value;
  
  const now = new Date();
  const timeMin = now.toISOString();
  
  const twoDaysLater = new Date(now);
  twoDaysLater.setDate(twoDaysLater.getDate() + 2);
  twoDaysLater.setHours(23, 59, 59, 999);
  const timeMax = twoDaysLater.toISOString();

  const events = await fetchEvents(accessToken, todoAuto, timeMin, timeMax);
  return events;
}

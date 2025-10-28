import { CalendarEvent, CalendarIds } from '../types/domain';

const CALENDAR_API_BASE = 'https://www.googleapis.com/calendar/v3';

export async function fetchCalendarList(accessToken: string): Promise<any[]> {
  const response = await fetch(`${CALENDAR_API_BASE}/users/me/calendarList`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch calendar list: ${response.statusText}`);
  }

  const data = await response.json();
  return data.items || [];
}

export async function createCalendar(accessToken: string, summary: string): Promise<any> {
  const response = await fetch(`${CALENDAR_API_BASE}/calendars`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      summary,
      timeZone: 'Asia/Tokyo',
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create calendar: ${response.statusText}`);
  }

  return await response.json();
}

export async function fetchEvents(
  accessToken: string,
  calendarId: string,
  timeMin: string,
  timeMax: string
): Promise<CalendarEvent[]> {
  const params = new URLSearchParams({
    timeMin,
    timeMax,
    singleEvents: 'true',
    orderBy: 'startTime',
  });

  const response = await fetch(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events?${params}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch events: ${response.statusText}`);
  }

  const data = await response.json();
  return data.items || [];
}

export async function insertEvent(
  accessToken: string,
  calendarId: string,
  event: Partial<CalendarEvent>
): Promise<CalendarEvent> {
  const response = await fetch(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to insert event: ${response.statusText}`);
  }

  return await response.json();
}

export async function updateEvent(
  accessToken: string,
  calendarId: string,
  eventId: string,
  event: Partial<CalendarEvent>
): Promise<CalendarEvent> {
  const response = await fetch(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(event),
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to update event: ${response.statusText}`);
  }

  return await response.json();
}

export async function deleteEvent(
  accessToken: string,
  calendarId: string,
  eventId: string
): Promise<void> {
  const response = await fetch(
    `${CALENDAR_API_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${eventId}`,
    {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to delete event: ${response.statusText}`);
  }
}

export async function getOrCreateTodoAutoCalendar(accessToken: string): Promise<CalendarIds> {
  const calendars = await fetchCalendarList(accessToken);
  
  const primaryCalendar = calendars.find((cal) => cal.primary);
  const todoAutoCalendar = calendars.find((cal) => cal.summary === 'Todo Auto');

  let todoAutoId: string;

  if (todoAutoCalendar) {
    todoAutoId = todoAutoCalendar.id;
  } else {
    const newCalendar = await createCalendar(accessToken, 'Todo Auto');
    todoAutoId = newCalendar.id;
  }

  return {
    primary: primaryCalendar?.id || 'primary',
    todoAuto: todoAutoId,
  };
}

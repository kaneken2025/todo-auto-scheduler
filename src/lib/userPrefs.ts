import { UserPref } from '../types/domain';
import { getDB } from './db';

const DEFAULT_USER_PREF_ID = 'default';

export async function getOrCreateDefaultUserPref(): Promise<UserPref> {
  const db = await getDB();
  
  let userPref = await db.get('userPrefs', DEFAULT_USER_PREF_ID);
  
  if (!userPref) {
    const now = new Date().toISOString();
    userPref = {
      id: DEFAULT_USER_PREF_ID,
      workHours: {
        monday: { start: '10:00', end: '19:00' },
        tuesday: { start: '10:00', end: '19:00' },
        wednesday: { start: '10:00', end: '19:00' },
        thursday: { start: '10:00', end: '19:00' },
        friday: { start: '10:00', end: '19:00' },
      },
      notificationMinutes: 10,
      createdAt: now,
      updatedAt: now,
    };
    
    await db.put('userPrefs', userPref);
  }
  
  return userPref;
}

export async function updateUserPref(updates: Partial<UserPref>): Promise<UserPref> {
  const db = await getDB();
  const current = await getOrCreateDefaultUserPref();
  
  const updated: UserPref = {
    ...current,
    ...updates,
    id: DEFAULT_USER_PREF_ID,
    updatedAt: new Date().toISOString(),
  };
  
  await db.put('userPrefs', updated);
  return updated;
}

export async function getUserPref(): Promise<UserPref> {
  return await getOrCreateDefaultUserPref();
}

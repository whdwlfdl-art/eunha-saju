import AsyncStorage from '@react-native-async-storage/async-storage';

import { isValidBirthDate } from '@/content/keys';
import type { BirthInput, Gender } from '@/content/types';

const KEY = 'eunha.birth.profile';

function isGender(value: unknown): value is Gender {
  return value === 'female' || value === 'male' || value === 'other';
}

export async function saveBirth(birth: BirthInput): Promise<void> {
  if (!isValidBirthDate(birth.date)) return;
  const payload: BirthInput = {
    date: birth.date,
    time: birth.timeUnknown ? '' : birth.time,
    timeUnknown: birth.timeUnknown,
    gender: birth.gender,
    name: birth.name?.trim() ?? '',
  };
  await AsyncStorage.setItem(KEY, JSON.stringify(payload));
}

export function birthRouteParams(birth: BirthInput) {
  return {
    date: birth.date,
    time: birth.timeUnknown ? '' : birth.time,
    timeUnknown: birth.timeUnknown ? '1' : '0',
    gender: birth.gender,
    name: birth.name?.trim() ?? '',
  };
}

export async function loadSavedBirth(): Promise<BirthInput | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BirthInput>;
    if (!parsed.date || !isValidBirthDate(parsed.date) || !isGender(parsed.gender)) {
      return null;
    }
    return {
      date: parsed.date,
      time: parsed.time ?? '',
      timeUnknown: Boolean(parsed.timeUnknown) || !parsed.time,
      gender: parsed.gender,
      name: parsed.name?.trim() ?? '',
    };
  } catch {
    return null;
  }
}

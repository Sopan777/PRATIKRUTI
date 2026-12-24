import type { PersonInfo, Answers } from './types';

const STORAGE_KEY = 'pratikruti:v2';

export interface StoredProgress {
  person: PersonInfo;
  answers: Answers;
  timestamp: number;
}

export function saveProgress(person: PersonInfo, answers: Answers): void {
  const data: StoredProgress = {
    person,
    answers,
    timestamp: Date.now(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadProgress(): StoredProgress | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function hasProgress(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

import { describe, it, expect } from 'vitest';
import { validateProfile } from './validate';
import type { Profile } from '../../src/lib/types';

describe('validateProfile', () => {
  it('rejects missing name', () => {
    const profile: Profile = {
      person: { name: '', age: 30 },
      path: 'full',
      guna: {
        primary: 'Wisdom',
        tie: false,
        scores: [
          { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Wisdom', mean: 4, percent: 75 },
          { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Passion', mean: 3, percent: 50 },
          { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      dosha: {
        primary: 'Ideas',
        tie: false,
        scores: [
          { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Ideas', mean: 4, percent: 75 },
          { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Decisions', mean: 3, percent: 50 },
          { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      raashi: { archetype: 'Pioneer', source: 'assessed' },
      nakshatra: { archetype: 'Teacher', source: 'assessed' },
      gotra: { archetype: 'Innovator', source: 'assessed' },
    };
    
    const error = validateProfile(profile);
    expect(error).toBe('Invalid name');
  });
  
  it('rejects age 5', () => {
    const profile: Profile = {
      person: { name: 'Test User', age: 5 },
      path: 'full',
      guna: {
        primary: 'Wisdom',
        tie: false,
        scores: [
          { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Wisdom', mean: 4, percent: 75 },
          { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Passion', mean: 3, percent: 50 },
          { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      dosha: {
        primary: 'Ideas',
        tie: false,
        scores: [
          { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Ideas', mean: 4, percent: 75 },
          { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Decisions', mean: 3, percent: 50 },
          { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      raashi: { archetype: 'Pioneer', source: 'assessed' },
      nakshatra: { archetype: 'Teacher', source: 'assessed' },
      gotra: { archetype: 'Innovator', source: 'assessed' },
    };
    
    const error = validateProfile(profile);
    expect(error).toBe('Invalid age');
  });
  
  it('rejects age 150', () => {
    const profile: Profile = {
      person: { name: 'Test User', age: 150 },
      path: 'full',
      guna: {
        primary: 'Wisdom',
        tie: false,
        scores: [
          { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Wisdom', mean: 4, percent: 75 },
          { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Passion', mean: 3, percent: 50 },
          { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      dosha: {
        primary: 'Ideas',
        tie: false,
        scores: [
          { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Ideas', mean: 4, percent: 75 },
          { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Decisions', mean: 3, percent: 50 },
          { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      raashi: { archetype: 'Pioneer', source: 'assessed' },
      nakshatra: { archetype: 'Teacher', source: 'assessed' },
      gotra: { archetype: 'Innovator', source: 'assessed' },
    };
    
    const error = validateProfile(profile);
    expect(error).toBe('Invalid age');
  });
  
  it('rejects unknown raashi', () => {
    const profile: Profile = {
      person: { name: 'Test User', age: 30, raashi: 'FakeRaashi' },
      path: 'full',
      guna: {
        primary: 'Wisdom',
        tie: false,
        scores: [
          { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Wisdom', mean: 4, percent: 75 },
          { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Passion', mean: 3, percent: 50 },
          { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      dosha: {
        primary: 'Ideas',
        tie: false,
        scores: [
          { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Ideas', mean: 4, percent: 75 },
          { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Decisions', mean: 3, percent: 50 },
          { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      raashi: { archetype: 'Pioneer', source: 'assessed' },
      nakshatra: { archetype: 'Teacher', source: 'assessed' },
      gotra: { archetype: 'Innovator', source: 'assessed' },
    };
    
    const error = validateProfile(profile);
    expect(error).toBe('Invalid raashi value');
  });
  
  it('rejects score out of range', () => {
    const profile: Profile = {
      person: { name: 'Test User', age: 30 },
      path: 'full',
      guna: {
        primary: 'Wisdom',
        tie: false,
        scores: [
          { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Wisdom', mean: 4, percent: 150 },
          { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Passion', mean: 3, percent: 50 },
          { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      dosha: {
        primary: 'Ideas',
        tie: false,
        scores: [
          { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Ideas', mean: 4, percent: 75 },
          { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Decisions', mean: 3, percent: 50 },
          { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      raashi: { archetype: 'Pioneer', source: 'assessed' },
      nakshatra: { archetype: 'Teacher', source: 'assessed' },
      gotra: { archetype: 'Innovator', source: 'assessed' },
    };
    
    const error = validateProfile(profile);
    expect(error).toBe('Invalid score values');
  });
  
  it('accepts valid profile', () => {
    const profile: Profile = {
      person: { name: 'Test User', age: 30 },
      path: 'full',
      guna: {
        primary: 'Wisdom',
        tie: false,
        scores: [
          { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Wisdom', mean: 4, percent: 75 },
          { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Passion', mean: 3, percent: 50 },
          { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      dosha: {
        primary: 'Ideas',
        tie: false,
        scores: [
          { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Ideas', mean: 4, percent: 75 },
          { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Decisions', mean: 3, percent: 50 },
          { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Stability', mean: 2, percent: 25 },
        ],
      },
      raashi: { archetype: 'Pioneer', source: 'assessed' },
      nakshatra: { archetype: 'Teacher', source: 'assessed' },
      gotra: { archetype: 'Innovator', source: 'assessed' },
    };
    
    const error = validateProfile(profile);
    expect(error).toBeNull();
  });
});

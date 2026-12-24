import { describe, it, expect } from 'vitest';
import { encodeResult, decodeResult } from './share';
import type { SharedResult } from './types';

describe('share encoding', () => {
  it('encode→decode round trip', () => {
    const original: SharedResult = {
      profile: {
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
      },
      report: {
        signature: 'Wisdom · Ideas · Teacher · Pioneer · Innovator',
        essence: 'Test essence',
        profile: 'Test profile',
        coreStrengths: ['Strength 1', 'Strength 2'],
        potentialChallenges: ['Challenge 1'],
        leadershipStyles: ['Style 1'],
        suitableRoles: ['Role 1'],
        characterStatement: 'Test statement',
        developmentSummary: 'Test summary',
        growthPriorities: [
          {
            area: 'Area 1',
            current: 'Current state',
            future: 'Future state',
            actions: ['Action 1', 'Action 2'],
          },
        ],
        growthFormula: {
          continueDoing: ['Continue 1'],
          reduce: ['Reduce 1'],
          develop: ['Develop 1'],
        },
        personalGrowthStatement: 'Personal statement',
      },
    };
    
    const hash = encodeResult(original);
    expect(hash).toBeTruthy();
    expect(typeof hash).toBe('string');
    
    const decoded = decodeResult(`#${hash}`);
    expect(decoded).toBeTruthy();
    expect(decoded?.profile.person.name).toBe('Test User');
    expect(decoded?.profile.person.age).toBe(30);
    expect(decoded?.report.signature).toBe('Wisdom · Ideas · Teacher · Pioneer · Innovator');
  });
  
  it('old v1 link with designation/eNo still decodes', () => {
    // Simulate an old v1 result with the old fields
    const oldV1: any = {
      profile: {
        person: {
          name: 'Old User',
          designation: 'Manager',
          function: 'Engineering',
          eNo: '12345',
          raashi: 'Mesha',
        },
        path: 'full',
        guna: {
          primary: 'Passion',
          tie: false,
          scores: [
            { id: 'rajas', label: 'Rajas', code: 'Rajas', group: 'guna', archetype: 'Passion', mean: 4, percent: 75 },
            { id: 'sattva', label: 'Sattva', code: 'Sattva', group: 'guna', archetype: 'Wisdom', mean: 3, percent: 50 },
            { id: 'tamas', label: 'Tamas', code: 'Tamas', group: 'guna', archetype: 'Stability', mean: 2, percent: 25 },
          ],
        },
        dosha: {
          primary: 'Decisions',
          tie: false,
          scores: [
            { id: 'pitta', label: 'Pitta', code: 'Pitta', group: 'dosha', archetype: 'Decisions', mean: 4, percent: 75 },
            { id: 'vata', label: 'Vata', code: 'Vata', group: 'dosha', archetype: 'Ideas', mean: 3, percent: 50 },
            { id: 'kapha', label: 'Kapha', code: 'Kapha', group: 'dosha', archetype: 'Stability', mean: 2, percent: 25 },
          ],
        },
        raashi: { archetype: 'Pioneer', source: 'declared', name: 'Mesha' },
        nakshatra: { archetype: 'Teacher', source: 'assessed' },
        gotra: { archetype: 'Innovator', source: 'assessed' },
      },
      report: {
        signature: 'Passion · Decisions · Teacher · Pioneer · Innovator',
        essence: 'Old essence',
        profile: 'Old profile',
        coreStrengths: ['Strength 1'],
        potentialChallenges: ['Challenge 1'],
        leadershipStyles: ['Style 1'],
        suitableRoles: ['Role 1'],
        characterStatement: 'Old statement',
        developmentSummary: 'Old summary',
        growthPriorities: [],
        growthFormula: {
          continueDoing: [],
          reduce: [],
          develop: [],
        },
        personalGrowthStatement: 'Old growth',
      },
    };
    
    const hash = encodeResult(oldV1);
    const decoded = decodeResult(`#${hash}`);
    
    expect(decoded).toBeTruthy();
    expect(decoded?.profile.person.name).toBe('Old User');
    // The extra fields should just be ignored
    expect(decoded?.report.signature).toBe('Passion · Decisions · Teacher · Pioneer · Innovator');
  });
});

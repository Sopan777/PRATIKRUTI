import type { Profile } from '../../src/lib/types';
import questionnaireData from '../../src/data/questionnaire.json';

export function validateProfile(profile: Profile): string | null {
  // Validate person info
  if (!profile.person?.name || profile.person.name.length > 100) {
    return 'Invalid name';
  }
  
  if (profile.person.designation && profile.person.designation.length > 100) {
    return 'Designation too long';
  }
  
  if (profile.person.function && profile.person.function.length > 100) {
    return 'Function too long';
  }
  
  if (profile.person.eNo && profile.person.eNo.length > 100) {
    return 'E.No too long';
  }
  
  // Validate path
  if (profile.path !== 'short' && profile.path !== 'full') {
    return 'Invalid path';
  }
  
  // Validate guna
  if (!profile.guna?.primary || !profile.guna.scores || profile.guna.scores.length !== 3) {
    return 'Invalid guna data';
  }
  
  // Validate dosha
  if (!profile.dosha?.primary || !profile.dosha.scores || profile.dosha.scores.length !== 3) {
    return 'Invalid dosha data';
  }
  
  // Validate scores are in range
  const allScores = [...profile.guna.scores, ...profile.dosha.scores];
  for (const score of allScores) {
    if (score.percent < 0 || score.percent > 100) {
      return 'Invalid score values';
    }
  }
  
  // Validate archetypes
  if (!profile.raashi?.archetype) {
    return 'Missing raashi archetype';
  }
  
  if (!profile.nakshatra?.archetype) {
    return 'Missing nakshatra archetype';
  }
  
  if (!profile.gotra?.archetype) {
    return 'Missing gotra archetype';
  }
  
  // Validate declared values against reference if present
  const { reference } = questionnaireData;
  
  if (profile.person.raashi && profile.person.raashi !== "I don't know") {
    if (!reference.raashiArchetype[profile.person.raashi]) {
      return 'Invalid raashi value';
    }
  }
  
  if (profile.person.nakshatra && profile.person.nakshatra !== "I don't know") {
    if (!reference.nakshatraArchetype[profile.person.nakshatra]) {
      return 'Invalid nakshatra value';
    }
  }
  
  if (profile.person.gotra && profile.person.gotra !== "I don't know") {
    if (!reference.gotraArchetype[profile.person.gotra]) {
      return 'Invalid gotra value';
    }
  }
  
  return null;
}

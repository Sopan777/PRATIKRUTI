import type { Profile } from '../../src/lib/types';
import questionnaireData from '../../src/data/questionnaire.json';

export function buildSystemInstruction(): string {
  return `You are a Pratikruti model expert. Pratikruti maps Ayurvedic Gunas, Doshas and Vedic archetypes (Raashi, Nakshatra cluster, Gotra) to workplace character and leadership. Use ONLY the model provided below. Be specific, warm and practical. No medical, astrological-prediction or fortune-telling claims.`;
}

export function buildModelContext(): string {
  const { reference, sections } = questionnaireData;
  
  let context = '# Pratikruti Model\n\n';
  
  // Guna Motivations
  context += '## Guna → Motivation\n';
  for (const [guna, motivation] of Object.entries(reference.gunaMotivation)) {
    context += `- ${guna}: ${motivation}\n`;
  }
  context += '\n';
  
  // Dosha Styles
  context += '## Dosha → Style\n';
  for (const [dosha, style] of Object.entries(reference.doshaStyle)) {
    context += `- ${dosha}: ${style}\n`;
  }
  context += '\n';
  
  // Raashi Archetypes
  context += '## Raashi → Archetype\n';
  for (const [raashi, archetype] of Object.entries(reference.raashiArchetype)) {
    const western = reference.raashiWestern[raashi];
    context += `- ${raashi} (${western}): ${archetype}\n`;
  }
  context += '\n';
  
  // Nakshatra Clusters
  context += '## Nakshatra Clusters → Archetype\n';
  const nakshatraClusters: Record<string, string[]> = {};
  for (const [nakshatra, archetype] of Object.entries(reference.nakshatraArchetype)) {
    if (!nakshatraClusters[archetype]) {
      nakshatraClusters[archetype] = [];
    }
    nakshatraClusters[archetype].push(nakshatra);
  }
  for (const [archetype, nakshatras] of Object.entries(nakshatraClusters)) {
    context += `- ${archetype}: ${nakshatras.join(', ')}\n`;
  }
  context += '\n';
  
  // Gotra Archetypes
  context += '## Gotra → Archetype\n';
  for (const [gotra, archetype] of Object.entries(reference.gotraArchetype)) {
    context += `- ${gotra}: ${archetype}\n`;
  }
  context += '\n';
  
  // Add trait descriptions from questions
  context += '## Trait Descriptions\n\n';
  
  for (const section of sections) {
    context += `### ${section.archetype} (${section.group})\n`;
    const traits = section.questions.slice(0, 5).map(q => q.text); // First 5 for brevity
    for (const trait of traits) {
      context += `- ${trait}\n`;
    }
    context += '\n';
  }
  
  return context;
}

export function buildUserPrompt(profile: Profile): string {
  const { person, path, guna, dosha, raashi, nakshatra, gotra, indicators } = profile;
  
  let prompt = '# User Profile\n\n';
  
  prompt += `Name: ${person.name}\n`;
  if (person.designation) prompt += `Designation: ${person.designation}\n`;
  if (person.function) prompt += `Function: ${person.function}\n`;
  prompt += `Assessment Path: ${path} (${path === 'short' ? '75' : '234'} questions)\n\n`;
  
  // Guna scores
  prompt += `## Primary Guna: ${guna.primary}${guna.tie ? ' (tie with another)' : ''}\n`;
  for (const score of guna.scores) {
    prompt += `- ${score.label}: ${score.percent}%\n`;
  }
  prompt += '\n';
  
  // Dosha scores
  prompt += `## Primary Dosha: ${dosha.primary}${dosha.tie ? ' (tie with another)' : ''}\n`;
  for (const score of dosha.scores) {
    prompt += `- ${score.label}: ${score.percent}%\n`;
  }
  prompt += '\n';
  
  // Archetypes
  prompt += `## Raashi Archetype: ${raashi.archetype}\n`;
  if (raashi.name) {
    prompt += `(Declared: ${raashi.name})\n`;
  } else if (raashi.top3) {
    prompt += `(Assessed from scores:\n`;
    for (const t of raashi.top3) {
      prompt += `  ${t.archetype}: ${t.percent}%\n`;
    }
    prompt += ')\n';
  }
  prompt += '\n';
  
  prompt += `## Nakshatra Archetype: ${nakshatra.archetype}\n`;
  if (nakshatra.name) {
    prompt += `(Declared: ${nakshatra.name})\n`;
  } else if (nakshatra.top3) {
    prompt += `(Assessed from scores:\n`;
    for (const t of nakshatra.top3) {
      prompt += `  ${t.archetype}: ${t.percent}%\n`;
    }
    prompt += ')\n';
  }
  prompt += '\n';
  
  prompt += `## Gotra Archetype: ${gotra.archetype}\n`;
  if (gotra.name) {
    prompt += `(Declared: ${gotra.name})\n`;
  } else if (gotra.top3) {
    prompt += `(Assessed from scores:\n`;
    for (const t of gotra.top3) {
      prompt += `  ${t.archetype}: ${t.percent}%\n`;
    }
    prompt += ')\n';
  }
  prompt += '\n';
  
  // Indicators if full path
  if (indicators && indicators.length > 0) {
    prompt += `## Top Indicators:\n`;
    for (const ind of indicators) {
      prompt += `- ${ind.label}: ${ind.percent}%\n`;
    }
    prompt += '\n';
  }
  
  // Task
  prompt += `# Task\n\n`;
  prompt += `Generate a comprehensive Pratikruti character report for ${person.name}.\n\n`;
  prompt += `The report must include:\n\n`;
  prompt += `1. **Pratikruti Character Signature**: A concise signature combining the primary Guna, Dosha, Nakshatra archetype, Raashi archetype, and Gotra archetype (e.g., "Rajas · Pitta · Sage · Explorer · Innovator")\n`;
  prompt += `2. **Character Essence**: A brief essence of their character\n`;
  prompt += `3. **Character Profile**: A detailed profile paragraph\n`;
  prompt += `4. **Core Strengths**: 5-7 specific strengths\n`;
  prompt += `5. **Potential Challenges**: 4-6 potential challenges\n`;
  prompt += `6. **Natural Leadership Styles**: 3-5 leadership approaches\n`;
  prompt += `7. **Suitable Roles**: 5-8 role types or positions\n`;
  prompt += `8. **Pratikruti Character Statement**: A one-sentence defining statement\n`;
  prompt += `9. **Development Summary**: A summary of development opportunities\n`;
  prompt += `10. **Top 5 Growth Priorities**: Exactly 5 priorities, each with current state, future vision, and 3-5 specific actions\n`;
  prompt += `11. **Pratikruti Growth Formula**: Continue doing, reduce, and develop lists\n`;
  prompt += `12. **Personal Growth Statement**: A personal closing statement\n\n`;
  prompt += `Ground all insights in the Pratikruti model provided. Be warm, specific, and actionable. Focus on workplace and leadership context.`;
  
  return prompt;
}

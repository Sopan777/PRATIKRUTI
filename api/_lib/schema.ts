export const reportSchema = {
  type: "object",
  properties: {
    signature: {
      type: "string",
      description: "e.g. 'Rajas · Pitta · Sage · Explorer · Innovator'"
    },
    essence: {
      type: "string",
      description: "Brief character essence paragraph"
    },
    profile: {
      type: "string",
      description: "Detailed character profile paragraph"
    },
    coreStrengths: {
      type: "array",
      items: { type: "string" },
      minItems: 5,
      maxItems: 7,
      description: "5-7 core strengths"
    },
    potentialChallenges: {
      type: "array",
      items: { type: "string" },
      minItems: 4,
      maxItems: 6,
      description: "4-6 potential challenges"
    },
    leadershipStyles: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 5,
      description: "3-5 leadership styles"
    },
    suitableRoles: {
      type: "array",
      items: { type: "string" },
      minItems: 5,
      maxItems: 8,
      description: "5-8 suitable roles"
    },
    characterStatement: {
      type: "string",
      description: "One-sentence character statement"
    },
    developmentSummary: {
      type: "string",
      description: "Development summary paragraph"
    },
    growthPriorities: {
      type: "array",
      items: {
        type: "object",
        properties: {
          area: { type: "string" },
          current: { type: "string" },
          future: { type: "string" },
          actions: {
            type: "array",
            items: { type: "string" }
          }
        },
        required: ["area", "current", "future", "actions"]
      },
      minItems: 5,
      maxItems: 5,
      description: "Exactly 5 growth priorities"
    },
    growthFormula: {
      type: "object",
      properties: {
        continueDoing: {
          type: "array",
          items: { type: "string" }
        },
        reduce: {
          type: "array",
          items: { type: "string" }
        },
        develop: {
          type: "array",
          items: { type: "string" }
        }
      },
      required: ["continueDoing", "reduce", "develop"]
    },
    personalGrowthStatement: {
      type: "string",
      description: "Personal growth statement paragraph"
    }
  },
  required: [
    "signature",
    "essence",
    "profile",
    "coreStrengths",
    "potentialChallenges",
    "leadershipStyles",
    "suitableRoles",
    "characterStatement",
    "developmentSummary",
    "growthPriorities",
    "growthFormula",
    "personalGrowthStatement"
  ]
};

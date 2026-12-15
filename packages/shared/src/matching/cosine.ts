import type { LearningPriority, ProficiencyLevel } from '../types/index.js';

export const PROFICIENCY_WEIGHTS: Record<ProficiencyLevel, number> = {
  Beginner: 0.25,
  Intermediate: 0.5,
  Advanced: 0.75,
  Expert: 1.0
};

export const PRIORITY_WEIGHTS: Record<LearningPriority, number> = {
  Low: 0.33,
  Medium: 0.67,
  High: 1.0
};

export interface WeightedSkillEntry {
  skillId: string;
  skillName: string;
  weight: number;
}

/**
 * Computes cosine similarity in [0, 1] between two sparse skill weight maps.
 * Returns 0 when either vector has zero magnitude.
 */
export function sparseCosineSimilarity(
  vecA: ReadonlyMap<string, number>,
  vecB: ReadonlyMap<string, number>
): number {
  if (vecA.size === 0 || vecB.size === 0) return 0;

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const [key, valA] of vecA.entries()) {
    magA += valA * valA;
    const valB = vecB.get(key);
    if (valB !== undefined) {
      dot += valA * valB;
    }
  }

  for (const valB of vecB.values()) {
    magB += valB * valB;
  }

  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  if (denom === 0) return 0;
  return Math.min(1, Math.max(0, dot / denom));
}

export interface BidirectionalMatchResult {
  score: number;
  userLearnsScore: number;
  partnerLearnsScore: number;
  isMutual: boolean;
  tier: 'Strong Reciprocal Match' | 'Good Reciprocal Match' | 'Partial Match';
  matchedTheyTeach: string[];
  matchedYouTeach: string[];
  explanation: string;
}

export function computeBidirectionalMatch(
  userOffered: WeightedSkillEntry[],
  userWanted: WeightedSkillEntry[],
  partnerOffered: WeightedSkillEntry[],
  partnerWanted: WeightedSkillEntry[]
): BidirectionalMatchResult {
  const uTeachMap = new Map(userOffered.map((s) => [s.skillId, s.weight]));
  const uLearnMap = new Map(userWanted.map((s) => [s.skillId, s.weight]));
  const pTeachMap = new Map(partnerOffered.map((s) => [s.skillId, s.weight]));
  const pLearnMap = new Map(partnerWanted.map((s) => [s.skillId, s.weight]));

  const simUserLearns = sparseCosineSimilarity(uLearnMap, pTeachMap);
  const simPartnerLearns = sparseCosineSimilarity(uTeachMap, pLearnMap);

  const userLearnsScore = Math.round(simUserLearns * 100);
  const partnerLearnsScore = Math.round(simPartnerLearns * 100);
  const score = Math.round(((simUserLearns + simPartnerLearns) / 2) * 100);
  const isMutual = simUserLearns > 0 && simPartnerLearns > 0;

  const matchedTheyTeach = partnerOffered
    .filter((s) => uLearnMap.has(s.skillId))
    .map((s) => s.skillName);
  const matchedYouTeach = userOffered
    .filter((s) => pLearnMap.has(s.skillId))
    .map((s) => s.skillName);

  const tier: BidirectionalMatchResult['tier'] =
    score >= 75
      ? 'Strong Reciprocal Match'
      : score >= 55
        ? 'Good Reciprocal Match'
        : 'Partial Match';

  let explanation = 'No direct skill overlap yet — explore shared categories.';
  if (matchedTheyTeach.length > 0 && matchedYouTeach.length > 0) {
    explanation = `${tier} – ${score}% · Teaches ${matchedTheyTeach.slice(0, 2).join(', ')}, wants ${matchedYouTeach.slice(0, 2).join(', ')}`;
  } else if (matchedTheyTeach.length > 0) {
    explanation = `Can teach you ${matchedTheyTeach.slice(0, 2).join(', ')} (${userLearnsScore}% learning alignment)`;
  } else if (matchedYouTeach.length > 0) {
    explanation = `Wants to learn ${matchedYouTeach.slice(0, 2).join(', ')} from you (${partnerLearnsScore}% mentoring alignment)`;
  }

  return {
    score,
    userLearnsScore,
    partnerLearnsScore,
    isMutual,
    tier,
    matchedTheyTeach,
    matchedYouTeach,
    explanation
  };
}

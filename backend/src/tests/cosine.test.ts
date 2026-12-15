import { describe, expect, it } from 'vitest';
import {
  computeBidirectionalMatch,
  PROFICIENCY_WEIGHTS,
  PRIORITY_WEIGHTS,
  sparseCosineSimilarity
} from '@skillsphere/shared';

describe('Bidirectional Cosine Similarity Matching', () => {
  it('returns 0 for empty vectors', () => {
    expect(sparseCosineSimilarity(new Map(), new Map([['a', 1]]))).toBe(0);
    expect(sparseCosineSimilarity(new Map([['a', 1]]), new Map())).toBe(0);
  });

  it('computes 100% score for identical reciprocal vectors', () => {
    const res = computeBidirectionalMatch(
      [{ skillId: 'react', skillName: 'React.js', weight: PROFICIENCY_WEIGHTS.Expert }],
      [{ skillId: 'python', skillName: 'Python', weight: PRIORITY_WEIGHTS.High }],
      [{ skillId: 'python', skillName: 'Python', weight: PROFICIENCY_WEIGHTS.Expert }],
      [{ skillId: 'react', skillName: 'React.js', weight: PRIORITY_WEIGHTS.High }]
    );

    expect(res.score).toBe(100);
    expect(res.userLearnsScore).toBe(100);
    expect(res.partnerLearnsScore).toBe(100);
    expect(res.isMutual).toBe(true);
    expect(res.tier).toBe('Strong Reciprocal Match');
    expect(res.matchedTheyTeach).toEqual(['Python']);
    expect(res.matchedYouTeach).toEqual(['React.js']);
  });

  it('distinguishes one-way overlap from mutual swap', () => {
    const res = computeBidirectionalMatch(
      [{ skillId: 'figma', skillName: 'Figma', weight: 1 }],
      [{ skillId: 'python', skillName: 'Python', weight: 1 }],
      [{ skillId: 'python', skillName: 'Python', weight: 1 }],
      [{ skillId: 'marketing', skillName: 'Marketing', weight: 1 }]
    );

    expect(res.userLearnsScore).toBe(100);
    expect(res.partnerLearnsScore).toBe(0);
    expect(res.score).toBe(50);
    expect(res.isMutual).toBe(false);
    expect(res.tier).toBe('Partial Match');
  });
});

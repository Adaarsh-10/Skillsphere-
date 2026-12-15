import type { SupabaseClient } from '@supabase/supabase-js';
import {
  computeBidirectionalMatch,
  type LearningPriority,
  type OfferedSkill,
  type PartnerMatch,
  type ProficiencyLevel,
  type WantedSkill,
  type WeightedSkillEntry
} from '@skillsphere/shared';
import { publicStorageUrl } from '../config/supabase.js';

interface MatchFilterParams {
  q?: string;
  category?: string;
  proficiency?: string;
  location?: string;
  minScore?: number;
  sort?: 'best' | 'active';
}

function mapOffered(rows: any[]): OfferedSkill[] {
  return rows.map((r) => ({
    id: r.id,
    skillId: r.skill_id,
    slug: r.skills?.slug ?? '',
    name: r.skills?.name ?? '',
    category: r.skills?.category ?? '',
    proficiency: r.proficiency as ProficiencyLevel,
    weight: Number(r.weight),
    yearsExperience: r.years_experience ?? 1
  }));
}

function mapWanted(rows: any[]): WantedSkill[] {
  return rows.map((r) => ({
    id: r.id,
    skillId: r.skill_id,
    slug: r.skills?.slug ?? '',
    name: r.skills?.name ?? '',
    category: r.skills?.category ?? '',
    priority: r.priority as LearningPriority,
    weight: Number(r.weight)
  }));
}

function toWeighted(list: Array<{ skillId: string; name: string; weight: number }>): WeightedSkillEntry[] {
  return list.map((item) => ({
    skillId: item.skillId,
    skillName: item.name,
    weight: item.weight
  }));
}

export async function findPartnerMatches(
  db: SupabaseClient,
  currentUserId: string,
  filters: MatchFilterParams = {}
): Promise<PartnerMatch[]> {
  const [profilesRes, offeredRes, wantedRes, requestsRes] = await Promise.all([
    db
      .from('profiles')
      .select('id, username, full_name, avatar_path, bio, location, last_active_at, account_status')
      .eq('account_status', 'active'),
    db
      .from('user_offered_skills')
      .select('id, user_id, skill_id, proficiency, weight, years_experience, skills(slug, name, category)'),
    db
      .from('user_wanted_skills')
      .select('id, user_id, skill_id, priority, weight, skills(slug, name, category)'),
    db
      .from('exchange_requests')
      .select('sender_id, receiver_id, status')
      .or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`)
  ]);

  const allProfiles = profilesRes.data ?? [];
  const allOffered = offeredRes.data ?? [];
  const allWanted = wantedRes.data ?? [];
  const requests = requestsRes.data ?? [];

  const offeredByUser = new Map<string, OfferedSkill[]>();
  for (const row of allOffered) {
    const arr = offeredByUser.get(row.user_id) ?? [];
    arr.push(...mapOffered([row]));
    offeredByUser.set(row.user_id, arr);
  }

  const wantedByUser = new Map<string, WantedSkill[]>();
  for (const row of allWanted) {
    const arr = wantedByUser.get(row.user_id) ?? [];
    arr.push(...mapWanted([row]));
    wantedByUser.set(row.user_id, arr);
  }

  const reqStatusByPartner = new Map<string, PartnerMatch['requestStatus']>();
  for (const r of requests) {
    const partnerId = r.sender_id === currentUserId ? r.receiver_id : r.sender_id;
    const prev = reqStatusByPartner.get(partnerId);
    if (prev !== 'accepted') {
      reqStatusByPartner.set(partnerId, r.status);
    }
  }

  const myOffered = toWeighted(offeredByUser.get(currentUserId) ?? []);
  const myWanted = toWeighted(wantedByUser.get(currentUserId) ?? []);

  const q = (filters.q ?? '').trim().toLowerCase();
  const minScore = filters.minScore ?? 0;

  const matches: PartnerMatch[] = [];
  for (const p of allProfiles) {
    if (p.id === currentUserId) continue;

    const pOffered = offeredByUser.get(p.id) ?? [];
    const pWanted = wantedByUser.get(p.id) ?? [];
    if (pOffered.length === 0 && pWanted.length === 0) continue;

    const computed = computeBidirectionalMatch(
      myOffered,
      myWanted,
      toWeighted(pOffered),
      toWeighted(pWanted)
    );

    const matchesQuery =
      !q ||
      p.full_name.toLowerCase().includes(q) ||
      p.username.toLowerCase().includes(q) ||
      pOffered.some((s) => s.name.toLowerCase().includes(q)) ||
      pWanted.some((s) => s.name.toLowerCase().includes(q));

    const matchesCat =
      !filters.category ||
      filters.category === 'All' ||
      pOffered.some((s) => s.category === filters.category) ||
      pWanted.some((s) => s.category === filters.category);

    const matchesProf =
      !filters.proficiency ||
      filters.proficiency === 'All' ||
      pOffered.some((s) => s.proficiency === filters.proficiency);

    const matchesLoc =
      !filters.location ||
      filters.location === 'All' ||
      p.location.toLowerCase().includes(filters.location.toLowerCase());

    if (!matchesQuery || !matchesCat || !matchesProf || !matchesLoc) continue;
    if (computed.score < minScore) continue;

    matches.push({
      userId: p.id,
      username: p.username,
      fullName: p.full_name,
      avatarUrl: publicStorageUrl('avatars', p.avatar_path),
      bio: p.bio ?? '',
      location: p.location ?? '',
      lastActiveAt: p.last_active_at,
      score: computed.score,
      userLearnsScore: computed.userLearnsScore,
      partnerLearnsScore: computed.partnerLearnsScore,
      isMutual: computed.isMutual,
      tier: computed.tier,
      explanation: computed.explanation,
      matchedTheyTeach: computed.matchedTheyTeach,
      matchedYouTeach: computed.matchedYouTeach,
      offeredSkills: pOffered,
      wantedSkills: pWanted,
      requestStatus: reqStatusByPartner.get(p.id) ?? 'none'
    });
  }

  matches.sort((a, b) => {
    if (filters.sort === 'active') {
      return new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime();
    }
    if (a.isMutual !== b.isMutual) return a.isMutual ? -1 : 1;
    return b.score - a.score;
  });

  return matches;
}

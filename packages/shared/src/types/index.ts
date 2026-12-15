export type ProficiencyLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
export type LearningPriority = 'Low' | 'Medium' | 'High';
export type LearningFormat = '1on1_video' | 'async_chat' | 'group_workshop' | 'hybrid';
export type AccountStatus = 'active' | 'suspended';

export interface Skill {
  id: string;
  slug: string;
  name: string;
  category: string;
  icon: string;
  description: string;
}

export interface OfferedSkill {
  id: string;
  skillId: string;
  slug: string;
  name: string;
  category: string;
  proficiency: ProficiencyLevel;
  weight: number;
  yearsExperience: number;
}

export interface WantedSkill {
  id: string;
  skillId: string;
  slug: string;
  name: string;
  category: string;
  priority: LearningPriority;
  weight: number;
}

export interface UserCapabilities {
  isLearner: boolean;
  isMentor: boolean;
  isCreator: boolean;
  isAdmin: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  avatarUrl: string | null;
  bio: string;
  location: string;
  timezone: string;
  learningFormat: LearningFormat;
  learningGoals: string;
  availability: { days: string[]; slots: string[] };
  experienceYears: number;
  onboardingCompleted: boolean;
  accountStatus: AccountStatus;
  capabilities: UserCapabilities;
  offeredSkills: OfferedSkill[];
  wantedSkills: WantedSkill[];
  lastActiveAt: string;
  createdAt: string;
}

export interface PartnerMatch {
  userId: string;
  username: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string;
  location: string;
  lastActiveAt: string;
  score: number;
  userLearnsScore: number;
  partnerLearnsScore: number;
  isMutual: boolean;
  tier: 'Strong Reciprocal Match' | 'Good Reciprocal Match' | 'Partial Match';
  explanation: string;
  matchedTheyTeach: string[];
  matchedYouTeach: string[];
  offeredSkills: OfferedSkill[];
  wantedSkills: WantedSkill[];
  requestStatus?: 'none' | 'pending' | 'accepted' | 'rejected' | 'cancelled';
}

export type ExchangeStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';
export type SessionStatus = 'upcoming' | 'completed' | 'cancelled';

export interface ExchangeRequestItem {
  id: string;
  senderId: string;
  receiverId: string;
  partner: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string | null;
    location: string;
  };
  offeredSkill: { id: string; name: string } | null;
  wantedSkill: { id: string; name: string } | null;
  compatibilityScore: number;
  message: string;
  status: ExchangeStatus;
  createdAt: string;
  respondedAt: string | null;
}

export interface SessionItem {
  id: string;
  exchangeRequestId: string | null;
  mentorId: string;
  learnerId: string;
  partner: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string | null;
  };
  roleInSession: 'mentor' | 'learner';
  skillName: string;
  title: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  notes: string;
  status: SessionStatus;
  hasReviewed: boolean;
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type PricingType = 'free' | 'one_time' | 'monthly' | 'yearly';
export type LessonType = 'video' | 'notes' | 'quiz' | 'assignment';

export interface CourseSummary {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorUsername: string;
  creatorAvatarUrl: string | null;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  level: CourseLevel;
  thumbnailUrl: string | null;
  pricingType: PricingType;
  priceCents: number;
  currency: string;
  status: 'draft' | 'published' | 'archived';
  isFeatured: boolean;
  ratingAvg: number;
  ratingCount: number;
  enrolmentCount: number;
  totalDurationMinutes: number;
  moduleCount?: number;
  isEnrolled?: boolean;
  progressPct?: number;
  isSaved?: boolean;
}

export interface CommunitySummary {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  visibility: 'public' | 'private' | 'invite_only';
  coverUrl: string | null;
  memberCount: number;
  isMember: boolean;
  memberRole: 'owner' | 'admin' | 'moderator' | 'member' | null;
}

export type NotificationCategory = 'skill_exchange' | 'academy' | 'communities' | 'messages' | 'system';

export interface NotificationItem {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  entityType: string;
  entityId: string | null;
  actionUrl: string;
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  attachmentPath: string | null;
  attachmentName: string | null;
  createdAt: string;
  clientTempId?: string;
}

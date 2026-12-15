import { z } from 'zod';

export const offeredSkillInputSchema = z.object({
  skillId: z.string().uuid(),
  proficiency: z.enum(['Beginner', 'Intermediate', 'Advanced', 'Expert']),
  yearsExperience: z.number().int().min(0).max(50).default(1)
});

export const wantedSkillInputSchema = z.object({
  skillId: z.string().uuid(),
  priority: z.enum(['Low', 'Medium', 'High'])
});

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  username: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/),
  location: z.string().trim().max(100).default(''),
  timezone: z.string().trim().max(64).default('UTC'),
  bio: z.string().trim().max(500).default(''),
  learningFormat: z.enum(['1on1_video', 'async_chat', 'group_workshop', 'hybrid']),
  learningGoals: z.string().trim().max(500).default(''),
  availability: z.object({
    days: z.array(z.string()).default([]),
    slots: z.array(z.string()).default([])
  }).default({ days: [], slots: [] }),
  offeredSkills: z.array(offeredSkillInputSchema).min(1, 'Select at least one skill you can teach'),
  wantedSkills: z.array(wantedSkillInputSchema).min(1, 'Select at least one skill you want to learn')
});

export const exchangeRequestCreateSchema = z.object({
  receiverId: z.string().uuid(),
  offeredSkillId: z.string().uuid().optional().nullable(),
  wantedSkillId: z.string().uuid().optional().nullable(),
  message: z.string().trim().min(5, 'Include a brief introduction message').max(1000)
});

export const sessionCreateSchema = z.object({
  exchangeRequestId: z.string().uuid().optional().nullable(),
  partnerId: z.string().uuid(),
  roleInSession: z.enum(['mentor', 'learner']).default('learner'),
  skillId: z.string().uuid().optional().nullable(),
  title: z.string().trim().min(3).max(140),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(15).max(240).default(45),
  meetingLink: z.string().trim().max(300).default(''),
  notes: z.string().trim().max(1000).default('')
});

export const courseCreateSchema = z.object({
  title: z.string().trim().min(4).max(140),
  subtitle: z.string().trim().max(240).default(''),
  description: z.string().trim().max(5000).default(''),
  category: z.string().trim().min(2).max(60),
  level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  pricingType: z.enum(['free', 'one_time', 'monthly', 'yearly']).default('free'),
  priceCents: z.number().int().min(0).max(500000).default(0),
  thumbnailPath: z.string().nullable().optional()
});

export const communityCreateSchema = z.object({
  name: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(1000),
  category: z.string().trim().min(2).max(60),
  visibility: z.enum(['public', 'private', 'invite_only']).default('public'),
  rulesMarkdown: z.string().trim().max(2000).default('')
});

export const chatMessageSchema = z.object({
  body: z.string().trim().max(4000).default(''),
  attachmentPath: z.string().nullable().optional(),
  attachmentName: z.string().max(200).nullable().optional(),
  clientTempId: z.string().max(80).optional()
}).refine((v) => v.body.length > 0 || Boolean(v.attachmentPath), {
  message: 'Message must contain text or an attachment'
});

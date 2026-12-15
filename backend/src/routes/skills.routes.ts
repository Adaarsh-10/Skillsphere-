import { Router } from 'express';
import {
  offeredSkillInputSchema,
  PROFICIENCY_WEIGHTS,
  PRIORITY_WEIGHTS,
  wantedSkillInputSchema
} from '@skillsphere/shared';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/errorHandler.js';
import { getDbClient } from '../config/supabase.js';

export const skillsRouter = Router();

skillsRouter.get('/', async (req, res, next) => {
  try {
    const db = getDbClient(req.headers.authorization?.slice(7));
    const q = String(req.query.q ?? '').trim();
    const category = String(req.query.category ?? '').trim();

    let query = db.from('skills').select('*').order('category').order('name');
    if (category && category !== 'All') query = query.eq('category', category);
    if (q) query = query.ilike('name', `%${q}%`);

    const { data, error } = await query;
    if (error) throw new AppError(error.message, 400, 'SKILLS_FETCH_FAILED');
    res.json({ data: data ?? [] });
  } catch (err) {
    next(err);
  }
});

skillsRouter.post('/offered', authenticate, validateBody(offeredSkillInputSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const { skillId, proficiency, yearsExperience } = req.body;
    const weight = PROFICIENCY_WEIGHTS[proficiency as keyof typeof PROFICIENCY_WEIGHTS];

    const { data, error } = await user.db
      .from('user_offered_skills')
      .upsert(
        {
          user_id: user.id,
          skill_id: skillId,
          proficiency,
          weight,
          years_experience: yearsExperience
        },
        { onConflict: 'user_id,skill_id' }
      )
      .select('id, skill_id, proficiency, weight, years_experience, skills(slug, name, category)')
      .single();

    if (error) throw new AppError(error.message, 400, 'ADD_OFFERED_FAILED');
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

skillsRouter.delete('/offered/:id', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { error } = await user.db
      .from('user_offered_skills')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', user.id);

    if (error) throw new AppError(error.message, 400, 'DELETE_OFFERED_FAILED');
    res.json({ data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

skillsRouter.post('/wanted', authenticate, validateBody(wantedSkillInputSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const { skillId, priority } = req.body;
    const weight = PRIORITY_WEIGHTS[priority as keyof typeof PRIORITY_WEIGHTS];

    const { data, error } = await user.db
      .from('user_wanted_skills')
      .upsert(
        {
          user_id: user.id,
          skill_id: skillId,
          priority,
          weight
        },
        { onConflict: 'user_id,skill_id' }
      )
      .select('id, skill_id, priority, weight, skills(slug, name, category)')
      .single();

    if (error) throw new AppError(error.message, 400, 'ADD_WANTED_FAILED');
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

skillsRouter.delete('/wanted/:id', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { error } = await user.db
      .from('user_wanted_skills')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', user.id);

    if (error) throw new AppError(error.message, 400, 'DELETE_WANTED_FAILED');
    res.json({ data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

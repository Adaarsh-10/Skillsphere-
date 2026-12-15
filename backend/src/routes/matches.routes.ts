import { Router } from 'express';
import { authenticate, AppError } from '../middleware/authenticate.js';
import { findPartnerMatches } from '../matching/matchService.js';

export const matchesRouter = Router();

matchesRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const matches = await findPartnerMatches(user.db, user.id, {
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      proficiency: typeof req.query.proficiency === 'string' ? req.query.proficiency : undefined,
      location: typeof req.query.location === 'string' ? req.query.location : undefined,
      minScore: req.query.minScore !== undefined ? Number(req.query.minScore) : 0,
      sort: req.query.sort === 'active' ? 'active' : 'best'
    });

    res.json({
      data: {
        matches,
        summary: {
          total: matches.length,
          highCompatibility: matches.filter((m) => m.score >= 70).length,
          pendingRequests: matches.filter((m) => m.requestStatus === 'pending').length
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

matchesRouter.get('/:username', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const matches = await findPartnerMatches(user.db, user.id);
    const partner = matches.find((m) => m.username === req.params.username);

    if (!partner) {
      throw new AppError('Partner profile not found', 404, 'PARTNER_NOT_FOUND');
    }

    const [profileRes, reviewsRes] = await Promise.all([
      user.db
        .from('profiles')
        .select('availability, experience_years, learning_format, learning_goals')
        .eq('id', partner.userId)
        .single(),
      user.db
        .from('session_reviews')
        .select('id, rating, comment, created_at, reviewer:profiles!session_reviews_reviewer_id_fkey(full_name, username)')
        .eq('reviewee_id', partner.userId)
        .order('created_at', { ascending: false })
        .limit(10)
    ]);

    res.json({
      data: {
        ...partner,
        availability: profileRes.data?.availability ?? { days: [], slots: [] },
        experienceYears: profileRes.data?.experience_years ?? 0,
        learningFormat: profileRes.data?.learning_format ?? 'hybrid',
        learningGoals: profileRes.data?.learning_goals ?? '',
        reviews: (reviewsRes.data ?? []).map((r: any) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.created_at,
          reviewerName: r.reviewer?.full_name ?? 'Member'
        }))
      }
    });
  } catch (err) {
    next(err);
  }
});

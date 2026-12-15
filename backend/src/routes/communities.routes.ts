import { Router } from 'express';
import { communityCreateSchema } from '@skillsphere/shared';
import { authenticate, optionalAuth, AppError } from '../middleware/authenticate.js';
import { validateBody } from '../middleware/errorHandler.js';
import { getDbClient, publicStorageUrl } from '../config/supabase.js';

export const communitiesRouter = Router();

communitiesRouter.get('/', optionalAuth, async (req, res, next) => {
  try {
    const db = req.user?.db ?? getDbClient();
    const q = String(req.query.q ?? '').trim();
    const category = String(req.query.category ?? '').trim();

    let query = db.from('communities').select('*').order('member_count', { ascending: false });
    if (category && category !== 'All') query = query.eq('category', category);
    if (q) query = query.ilike('name', `%${q}%`);

    const { data, error } = await query;
    if (error) throw new AppError(error.message, 400, 'COMMUNITIES_FETCH_FAILED');

    const memberships = new Map<string, string>();
    if (req.user) {
      const { data: mRows } = await db
        .from('community_members')
        .select('community_id, role, status')
        .eq('user_id', req.user.id)
        .eq('status', 'active');
      for (const m of mRows ?? []) memberships.set(m.community_id, m.role);
    }

    res.json({
      data: (data ?? []).map((c: any) => ({
        id: c.id,
        ownerId: c.owner_id,
        slug: c.slug,
        name: c.name,
        description: c.description,
        category: c.category,
        visibility: c.visibility,
        coverUrl: publicStorageUrl('community-assets', c.cover_path),
        memberCount: c.member_count,
        isMember: memberships.has(c.id),
        memberRole: memberships.get(c.id) ?? null
      }))
    });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.post('/', authenticate, validateBody(communityCreateSchema), async (req, res, next) => {
  try {
    const user = req.user!;
    const b = req.body;
    const slug = `${b.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 42)}-${crypto.randomUUID().slice(0, 5)}`;

    const { data: comm, error } = await user.db
      .from('communities')
      .insert({
        owner_id: user.id,
        slug,
        name: b.name,
        description: b.description,
        category: b.category,
        visibility: b.visibility,
        rules_markdown: b.rulesMarkdown,
        member_count: 1
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'COMMUNITY_CREATE_FAILED');

    await user.db.from('community_members').insert({
      community_id: comm.id,
      user_id: user.id,
      role: 'owner',
      status: 'active'
    });

    res.status(201).json({ data: comm });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.get('/:slug', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: comm, error } = await user.db
      .from('communities')
      .select('*, owner:profiles!communities_owner_id_fkey(id, full_name, username, avatar_path)')
      .eq('slug', req.params.slug)
      .single();

    if (error || !comm) throw new AppError('Community not found', 404, 'NOT_FOUND');

    const [membersRes, postsRes, eventsRes, myMemRes, myLikesRes, myRsvpsRes] = await Promise.all([
      user.db
        .from('community_members')
        .select('role, status, joined_at, user:profiles(id, full_name, username, avatar_path)')
        .eq('community_id', comm.id)
        .eq('status', 'active'),
      user.db
        .from('community_posts')
        .select('*, author:profiles!community_posts_author_id_fkey(id, full_name, username, avatar_path), comments:community_comments(id, body, created_at, author:profiles!community_comments_author_id_fkey(id, full_name, username, avatar_path))')
        .eq('community_id', comm.id)
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false }),
      user.db
        .from('community_events')
        .select('*')
        .eq('community_id', comm.id)
        .order('starts_at', { ascending: true }),
      user.db
        .from('community_members')
        .select('role, status')
        .eq('community_id', comm.id)
        .eq('user_id', user.id)
        .maybeSingle(),
      user.db.from('community_post_likes').select('post_id').eq('user_id', user.id),
      user.db.from('community_event_rsvps').select('event_id').eq('user_id', user.id)
    ]);

    const likedSet = new Set((myLikesRes.data ?? []).map((l: any) => l.post_id));
    const rsvpSet = new Set((myRsvpsRes.data ?? []).map((r: any) => r.event_id));

    res.json({
      data: {
        id: comm.id,
        slug: comm.slug,
        name: comm.name,
        description: comm.description,
        category: comm.category,
        visibility: comm.visibility,
        rulesMarkdown: comm.rules_markdown,
        memberCount: comm.member_count,
        owner: {
          id: comm.owner.id,
          fullName: comm.owner.full_name,
          username: comm.owner.username
        },
        isMember: myMemRes.data?.status === 'active',
        memberRole: myMemRes.data?.role ?? null,
        members: (membersRes.data ?? []).map((m: any) => ({
          id: m.user.id,
          fullName: m.user.full_name,
          username: m.user.username,
          avatarUrl: publicStorageUrl('avatars', m.user.avatar_path),
          role: m.role
        })),
        posts: (postsRes.data ?? []).map((p: any) => ({
          id: p.id,
          title: p.title,
          body: p.body,
          postType: p.post_type,
          resourceUrl: p.resource_url,
          likeCount: p.like_count,
          commentCount: p.comment_count,
          isLiked: likedSet.has(p.id),
          createdAt: p.created_at,
          author: {
            id: p.author.id,
            fullName: p.author.full_name,
            username: p.author.username,
            avatarUrl: publicStorageUrl('avatars', p.author.avatar_path)
          },
          comments: (p.comments ?? []).map((c: any) => ({
            id: c.id,
            body: c.body,
            createdAt: c.created_at,
            authorName: c.author?.full_name ?? 'Member'
          }))
        })),
        events: (eventsRes.data ?? []).map((ev: any) => ({
          ...ev,
          isRsvped: rsvpSet.has(ev.id)
        }))
      }
    });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.post('/:id/join', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: comm } = await user.db
      .from('communities')
      .select('id, visibility, member_count')
      .eq('id', req.params.id)
      .single();

    if (!comm) throw new AppError('Community not found', 404, 'NOT_FOUND');

    const status = comm.visibility === 'public' ? 'active' : 'pending';
    await user.db.from('community_members').upsert(
      { community_id: comm.id, user_id: user.id, role: 'member', status },
      { onConflict: 'community_id,user_id' }
    );

    if (status === 'active') {
      await user.db
        .from('communities')
        .update({ member_count: (comm.member_count ?? 1) + 1 })
        .eq('id', comm.id);
    }

    res.json({ data: { status } });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.delete('/:id/leave', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    await user.db
      .from('community_members')
      .delete()
      .eq('community_id', req.params.id)
      .eq('user_id', user.id);

    res.json({ data: { left: true } });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.post('/:id/posts', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const body = String(req.body?.body ?? '').trim();
    const title = String(req.body?.title ?? '').trim();
    const postType = req.body?.postType === 'resource' ? 'resource' : 'discussion';
    const resourceUrl = req.body?.resourceUrl ? String(req.body.resourceUrl) : null;
    if (!body) throw new AppError('Post content is required', 400, 'VALIDATION_ERROR');

    const { data, error } = await user.db
      .from('community_posts')
      .insert({
        community_id: req.params.id,
        author_id: user.id,
        title,
        body,
        post_type: postType,
        resource_url: resourceUrl
      })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'POST_CREATE_FAILED');
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.post('/posts/:postId/comments', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const body = String(req.body?.body ?? '').trim();
    if (!body) throw new AppError('Comment cannot be empty', 400, 'VALIDATION_ERROR');

    const { data, error } = await user.db
      .from('community_comments')
      .insert({ post_id: req.params.postId, author_id: user.id, body })
      .select('*')
      .single();

    if (error) throw new AppError(error.message, 400, 'COMMENT_FAILED');

    const { count } = await user.db
      .from('community_comments')
      .select('id', { count: 'exact', head: true })
      .eq('post_id', req.params.postId);

    await user.db
      .from('community_posts')
      .update({ comment_count: count ?? 1 })
      .eq('id', req.params.postId);

    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.post('/posts/:postId/like', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: existing } = await user.db
      .from('community_post_likes')
      .select('post_id')
      .eq('post_id', req.params.postId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await user.db
        .from('community_post_likes')
        .delete()
        .eq('post_id', req.params.postId)
        .eq('user_id', user.id);
    } else {
      await user.db
        .from('community_post_likes')
        .insert({ post_id: req.params.postId, user_id: user.id });
    }

    const { count } = await user.db
      .from('community_post_likes')
      .select('post_id', { count: 'exact', head: true })
      .eq('post_id', req.params.postId);

    await user.db
      .from('community_posts')
      .update({ like_count: count ?? 0 })
      .eq('id', req.params.postId);

    res.json({ data: { liked: !existing, likeCount: count ?? 0 } });
  } catch (err) {
    next(err);
  }
});

communitiesRouter.post('/events/:eventId/rsvp', authenticate, async (req, res, next) => {
  try {
    const user = req.user!;
    const { data: existing } = await user.db
      .from('community_event_rsvps')
      .select('event_id')
      .eq('event_id', req.params.eventId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) {
      await user.db
        .from('community_event_rsvps')
        .delete()
        .eq('event_id', req.params.eventId)
        .eq('user_id', user.id);
    } else {
      await user.db
        .from('community_event_rsvps')
        .insert({ event_id: req.params.eventId, user_id: user.id });
    }

    const { count } = await user.db
      .from('community_event_rsvps')
      .select('event_id', { count: 'exact', head: true })
      .eq('event_id', req.params.eventId);

    await user.db
      .from('community_events')
      .update({ rsvp_count: count ?? 0 })
      .eq('id', req.params.eventId);

    res.json({ data: { rsvped: !existing, rsvpCount: count ?? 0 } });
  } catch (err) {
    next(err);
  }
});

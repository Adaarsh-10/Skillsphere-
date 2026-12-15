-- seed.sql
-- Canonical skill taxonomy + realistic SkillSphere sample data (design.md Section 10)

INSERT INTO public.skills (slug, name, category, icon, description) VALUES
  ('react', 'React.js', 'Programming', 'code', 'Modern React hooks, components, and state architecture'),
  ('typescript', 'TypeScript', 'Programming', 'data_object', 'Static typing and scalable application architecture'),
  ('svelte', 'Svelte', 'Programming', 'bolt', 'Reactive UI compilation and Svelte 5 runes'),
  ('python', 'Python Programming', 'Programming', 'terminal', 'Automation, APIs, scripting, and backend engineering'),
  ('nodejs', 'Node.js & Express', 'Programming', 'dns', 'Server-side JavaScript APIs and real-time services'),
  ('sql', 'PostgreSQL & SQL', 'Programming', 'database', 'Relational schema design, indexing, and RLS security'),
  ('html-css', 'HTML & CSS', 'Programming', 'web', 'Semantic markup, modern CSS grid, and responsive layout'),
  ('uiux', 'UI/UX Design', 'Design', 'design_services', 'User flows, wireframing, usability testing, and design systems'),
  ('figma', 'Figma Systems', 'Design', 'layers', 'Design tokens, component variants, and interactive prototyping'),
  ('graphic-design', 'Graphic Design', 'Design', 'palette', 'Brand identity, typography, and editorial composition'),
  ('motion-design', 'Motion & Micro-interactions', 'Design', 'animation', 'UI choreography and accessible transitions'),
  ('dataviz', 'Data Visualization', 'Data Science', 'monitoring', 'Interactive charts, storytelling, and analytical dashboards'),
  ('machine-learning', 'Machine Learning', 'Data Science', 'psychology', 'Supervised learning, evaluation, and practical modeling'),
  ('data-analysis', 'Data Analysis & Pandas', 'Data Science', 'analytics', 'Exploratory analysis, cleaning, and statistical insight'),
  ('marketing', 'Digital Marketing', 'Marketing', 'campaign', 'SEO, acquisition funnels, and growth analytics'),
  ('content-strategy', 'Content Strategy', 'Marketing', 'edit_note', 'Editorial planning, positioning, and technical writing'),
  ('product-strategy', 'Product Strategy', 'Business', 'rocket_launch', 'Roadmapping, user discovery, and go-to-market execution'),
  ('product-growth', 'Product Growth', 'Business', 'trending_up', 'Activation loops, retention metrics, and experimentation'),
  ('public-speaking', 'Public Speaking', 'Communication', 'mic', 'Technical presentations, storytelling, and workshop facilitation'),
  ('project-management', 'Agile & Project Management', 'Business', 'view_kanban', 'Sprint planning, async collaboration, and delivery')
ON CONFLICT (slug) DO NOTHING;

-- Demo users (password for all demo accounts: SkillSphere2026!)
DO $$
DECLARE
  u_maya uuid := '11111111-1111-4111-8111-111111111101';
  u_liam uuid := '11111111-1111-4111-8111-111111111102';
  u_priya uuid := '11111111-1111-4111-8111-111111111103';
  u_alex uuid := '11111111-1111-4111-8111-111111111104';
  u_sam uuid := '11111111-1111-4111-8111-111111111105';
  u_elena uuid := '11111111-1111-4111-8111-111111111106';
  u_admin uuid := '11111111-1111-4111-8111-111111111199';
  v_hash text := extensions.crypt('SkillSphere2026!', extensions.gen_salt('bf'));
BEGIN
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token
  ) VALUES
    ('00000000-0000-0000-0000-000000000000', u_maya, 'authenticated', 'authenticated', 'maya@skillsphere.dev', v_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Maya Lin","username":"mayalin"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_liam, 'authenticated', 'authenticated', 'liam@skillsphere.dev', v_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Liam Chen","username":"liamchen"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_priya, 'authenticated', 'authenticated', 'priya@skillsphere.dev', v_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Priya Patel","username":"priyapatel"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_alex, 'authenticated', 'authenticated', 'alex@skillsphere.dev', v_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Alex Morgan","username":"alexmorgan"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_sam, 'authenticated', 'authenticated', 'sam@skillsphere.dev', v_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sam Taylor","username":"samtaylor"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_elena, 'authenticated', 'authenticated', 'elena@skillsphere.dev', v_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Elena Rostova","username":"elenarostova"}', now(), now(), '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', u_admin, 'authenticated', 'authenticated', 'admin@skillsphere.dev', v_hash, now(), '{"provider":"email","providers":["email"],"role":"admin"}', '{"full_name":"Jordan Vance","username":"admin"}', now(), now(), '', '', '', '')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  SELECT gen_random_uuid(), u.id, u.id::text, 'email', jsonb_build_object('sub', u.id::text, 'email', u.email), now(), now(), now()
  FROM auth.users u
  WHERE u.id IN (u_maya, u_liam, u_priya, u_alex, u_sam, u_elena, u_admin)
    AND NOT EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = u.id AND i.provider = 'email');

  UPDATE public.profiles SET
    bio = 'Product Designer & Frontend Engineer exploring data pipelines and growth strategy.',
    location = 'San Francisco, CA',
    timezone = 'America/Los_Angeles',
    learning_format = '1on1_video',
    learning_goals = 'Build end-to-end Python analytics workflows while mentoring peers in React & Figma.',
    availability = '{"days":["Tue","Thu","Sat"],"slots":["16:00-18:00","10:00-12:00"]}'::jsonb,
    experience_years = 5,
    onboarding_completed = true,
    last_active_at = now() - interval '3 minutes'
  WHERE id = u_maya;

  UPDATE public.profiles SET
    bio = 'Senior Data Engineer building real-time analytics pipelines. Looking to level up my frontend craft and UI/UX systems.',
    location = 'San Francisco, CA',
    timezone = 'America/Los_Angeles',
    learning_format = '1on1_video',
    learning_goals = 'Master React component architecture and design systems.',
    availability = '{"days":["Mon","Wed","Thu"],"slots":["16:00-19:00"]}'::jsonb,
    experience_years = 6,
    onboarding_completed = true,
    last_active_at = now() - interval '12 minutes'
  WHERE id = u_liam;

  UPDATE public.profiles SET
    bio = 'Growth Marketing Lead focused on SaaS acquisition funnels. Excited to exchange marketing strategy for React and Figma skills.',
    location = 'New York, NY',
    timezone = 'America/New_York',
    learning_format = 'hybrid',
    learning_goals = 'Ship interactive growth experiments in React and Figma.',
    availability = '{"days":["Tue","Fri"],"slots":["10:00-13:00"]}'::jsonb,
    experience_years = 7,
    onboarding_completed = true,
    last_active_at = now() - interval '35 minutes'
  WHERE id = u_priya;

  UPDATE public.profiles SET
    bio = 'Frontend Engineer & React mentor passionate about accessible design systems and visual craft.',
    location = 'Seattle, WA',
    timezone = 'America/Los_Angeles',
    learning_format = '1on1_video',
    learning_goals = 'Deepen UI/UX Design & Figma prototyping fluency.',
    availability = '{"days":["Mon","Thu","Sat"],"slots":["14:00-17:00"]}'::jsonb,
    experience_years = 4,
    onboarding_completed = true,
    last_active_at = now() - interval '5 minutes'
  WHERE id = u_alex;

  UPDATE public.profiles SET
    bio = 'Design Lead & Educator teaching UI/UX Design Fundamentals and Figma Systems.',
    location = 'Austin, TX',
    timezone = 'America/Chicago',
    learning_format = 'group_workshop',
    learning_goals = 'Build dynamic interactive prototypes with React.js.',
    availability = '{"days":["Wed","Sat"],"slots":["11:00-15:00"]}'::jsonb,
    experience_years = 8,
    onboarding_completed = true,
    last_active_at = now() - interval '18 minutes'
  WHERE id = u_sam;

  UPDATE public.profiles SET
    bio = 'Product Strategist helping technical founders refine go-to-market plans and user research workflows.',
    location = 'Austin, TX',
    timezone = 'America/Chicago',
    learning_format = 'hybrid',
    learning_goals = 'Learn UI/UX critique frameworks and PostgreSQL analytics.',
    availability = '{"days":["Tue","Thu"],"slots":["15:00-18:00"]}'::jsonb,
    experience_years = 6,
    onboarding_completed = true,
    last_active_at = now() - interval '90 minutes'
  WHERE id = u_elena;

  UPDATE public.profiles SET
    bio = 'SkillSphere Platform Administrator & Trust Lead.',
    location = 'Remote',
    onboarding_completed = true
  WHERE id = u_admin;

  -- Offered skills
  INSERT INTO public.user_offered_skills (user_id, skill_id, proficiency, weight, years_experience)
  SELECT u_maya, id, v.prof, v.w, v.yrs FROM public.skills s
  JOIN (VALUES
    ('react', 'Expert', 1.00, 5),
    ('uiux', 'Advanced', 0.75, 4),
    ('figma', 'Expert', 1.00, 5),
    ('typescript', 'Intermediate', 0.50, 3)
  ) AS v(slug, prof, w, yrs) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_offered_skills (user_id, skill_id, proficiency, weight, years_experience)
  SELECT u_liam, id, v.prof, v.w, v.yrs FROM public.skills s
  JOIN (VALUES
    ('python', 'Expert', 1.00, 6),
    ('dataviz', 'Advanced', 0.75, 4),
    ('sql', 'Expert', 1.00, 6)
  ) AS v(slug, prof, w, yrs) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_offered_skills (user_id, skill_id, proficiency, weight, years_experience)
  SELECT u_priya, id, v.prof, v.w, v.yrs FROM public.skills s
  JOIN (VALUES
    ('marketing', 'Expert', 1.00, 7),
    ('product-growth', 'Advanced', 0.75, 5)
  ) AS v(slug, prof, w, yrs) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_offered_skills (user_id, skill_id, proficiency, weight, years_experience)
  SELECT u_alex, id, v.prof, v.w, v.yrs FROM public.skills s
  JOIN (VALUES
    ('react', 'Advanced', 0.75, 4),
    ('html-css', 'Expert', 1.00, 5),
    ('dataviz', 'Advanced', 0.75, 3)
  ) AS v(slug, prof, w, yrs) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_offered_skills (user_id, skill_id, proficiency, weight, years_experience)
  SELECT u_sam, id, v.prof, v.w, v.yrs FROM public.skills s
  JOIN (VALUES
    ('uiux', 'Expert', 1.00, 8),
    ('figma', 'Expert', 1.00, 7),
    ('graphic-design', 'Advanced', 0.75, 6)
  ) AS v(slug, prof, w, yrs) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_offered_skills (user_id, skill_id, proficiency, weight, years_experience)
  SELECT u_elena, id, v.prof, v.w, v.yrs FROM public.skills s
  JOIN (VALUES
    ('product-strategy', 'Expert', 1.00, 6),
    ('marketing', 'Intermediate', 0.50, 3)
  ) AS v(slug, prof, w, yrs) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  -- Wanted skills
  INSERT INTO public.user_wanted_skills (user_id, skill_id, priority, weight)
  SELECT u_maya, id, v.prio, v.w FROM public.skills s
  JOIN (VALUES
    ('python', 'High', 1.00),
    ('dataviz', 'Medium', 0.67),
    ('marketing', 'Medium', 0.67)
  ) AS v(slug, prio, w) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_wanted_skills (user_id, skill_id, priority, weight)
  SELECT u_liam, id, v.prio, v.w FROM public.skills s
  JOIN (VALUES
    ('react', 'High', 1.00),
    ('uiux', 'High', 1.00)
  ) AS v(slug, prio, w) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_wanted_skills (user_id, skill_id, priority, weight)
  SELECT u_priya, id, v.prio, v.w FROM public.skills s
  JOIN (VALUES
    ('react', 'High', 1.00),
    ('figma', 'Medium', 0.67)
  ) AS v(slug, prio, w) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_wanted_skills (user_id, skill_id, priority, weight)
  SELECT u_alex, id, v.prio, v.w FROM public.skills s
  JOIN (VALUES
    ('uiux', 'High', 1.00),
    ('figma', 'High', 1.00)
  ) AS v(slug, prio, w) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_wanted_skills (user_id, skill_id, priority, weight)
  SELECT u_sam, id, v.prio, v.w FROM public.skills s
  JOIN (VALUES
    ('react', 'High', 1.00),
    ('typescript', 'Medium', 0.67)
  ) AS v(slug, prio, w) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;

  INSERT INTO public.user_wanted_skills (user_id, skill_id, priority, weight)
  SELECT u_elena, id, v.prio, v.w FROM public.skills s
  JOIN (VALUES
    ('uiux', 'Medium', 0.67),
    ('sql', 'Low', 0.33)
  ) AS v(slug, prio, w) ON s.slug = v.slug
  ON CONFLICT (user_id, skill_id) DO NOTHING;
END $$;

-- Sample Academy Courses, Modules, Lessons & Enrollments
DO $$
DECLARE
  u_maya uuid := '11111111-1111-4111-8111-111111111101';
  u_liam uuid := '11111111-1111-4111-8111-111111111102';
  u_priya uuid := '11111111-1111-4111-8111-111111111103';
  u_sam uuid := '11111111-1111-4111-8111-111111111105';
  c_uiux uuid := '22222222-2222-4222-8222-222222222201';
  c_python uuid := '22222222-2222-4222-8222-222222222202';
  c_growth uuid := '22222222-2222-4222-8222-222222222203';
  m1 uuid := '33333333-3333-4333-8333-333333333301';
  m2 uuid := '33333333-3333-4333-8333-333333333302';
  m3 uuid := '33333333-3333-4333-8333-333333333303';
  m4 uuid := '33333333-3333-4333-8333-333333333304';
  m5 uuid := '33333333-3333-4333-8333-333333333305';
  l1 uuid := '44444444-4444-4444-8444-444444444401';
  l2 uuid := '44444444-4444-4444-8444-444444444402';
  l3 uuid := '44444444-4444-4444-8444-444444444403';
  l4 uuid := '44444444-4444-4444-8444-444444444404';
  l5 uuid := '44444444-4444-4444-8444-444444444405';
  l6 uuid := '44444444-4444-4444-8444-444444444406';
  l7 uuid := '44444444-4444-4444-8444-444444444407';
  en_py uuid := '55555555-5555-4555-8555-555555555501';
  en_gr uuid := '55555555-5555-4555-8555-555555555502';
BEGIN
  INSERT INTO public.courses (id, creator_id, slug, title, subtitle, description, category, level, pricing_type, price_cents, status, is_featured, rating_avg, rating_count, enrolment_count, total_duration_minutes)
  VALUES
    (c_uiux, u_sam, 'ui-ux-design-fundamentals', 'UI/UX Design Fundamentals', 'Design human-centered digital products from research to Figma prototypes.', 'Master layout systems, visual hierarchy, accessibility, and interactive component libraries in this structured beginner-friendly curriculum.', 'Design', 'Beginner', 'free', 0, 'published', true, 4.90, 128, 1240, 240),
    (c_python, u_liam, 'python-programming-and-data-visualization', 'Python Programming & Data Visualization', 'Build analytical pipelines and compelling visual stories with Python.', 'Go from clean Python data structures to Pandas transforms, Matplotlib, and interactive dashboard patterns.', 'Data Science', 'Intermediate', 'one_time', 4900, 'published', true, 4.85, 94, 860, 360),
    (c_growth, u_priya, 'digital-marketing-and-growth-analytics', 'Digital Marketing & Growth Analytics', 'Design repeatable acquisition loops and measure SaaS funnel retention.', 'Learn practical SEO, lifecycle messaging, cohort analysis, and experiment design.', 'Marketing', 'Intermediate', 'monthly', 1900, 'published', false, 4.78, 62, 540, 210)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.course_modules (id, course_id, title, description, sort_order) VALUES
    (m1, c_uiux, 'Module 1: Foundations of Visual Hierarchy', 'Typography, spacing scales, and contrast.', 1),
    (m2, c_uiux, 'Module 2: Figma Tokens & Prototyping', 'Variables, auto-layout, and critique workflows.', 2),
    (m3, c_python, 'Module 1: Python Data Workflows', 'Clean data modeling and transformations.', 1),
    (m4, c_python, 'Module 2: Storytelling with Charts', 'Choosing accessible palettes and chart types.', 2),
    (m5, c_growth, 'Module 1: SaaS Funnel Diagnostics', 'Activation, retention, and cohort tracking.', 1)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.course_lessons (id, module_id, title, lesson_type, content_markdown, quiz_json, assignment_prompt, duration_minutes, is_preview, sort_order) VALUES
    (l1, m1, 'Welcome & Design Thinking Overview', 'video', '## Lesson Overview\nExplore how intentional spacing and typography create calm, scannable educational interfaces.', NULL, '', 12, true, 1),
    (l2, m1, '4px Grid & Contrast Checklist', 'notes', '## Key Takeaways\n- Use a consistent 4px base unit.\n- Pair color with text or iconography for every status badge.\n- Target WCAG 2.2 AA contrast ratios across surfaces.', NULL, '', 15, false, 2),
    (l3, m2, 'Design Systems Knowledge Check', 'quiz', 'Test your understanding of semantic color tokens and glassmorphism restraint.', '{"questions":[{"id":"q1","prompt":"Where should glassmorphism surfaces be avoided?","options":["Top navigation bars","Dense data tables and long transcripts","Floating search overlays"],"correctIndex":1},{"id":"q2","prompt":"What base spacing unit anchors SkillSphere layouts?","options":["4px","7px","15px"],"correctIndex":0}]}'::jsonb, '', 10, false, 1),
    (l4, m3, 'Python Environment & DataFrames', 'video', '## Data Pipelines\nSet up reproducible environments and vectorize transformations cleanly.', NULL, '', 22, true, 1),
    (l5, m3, 'Cleaning Messy Event Logs', 'assignment', 'Apply Pandas transformations to deduplicate user session timestamps.', NULL, 'Submit a summary of the three normalization steps you applied to your sample dataset.', 30, false, 2),
    (l6, m4, 'Designing Readable Analytical Charts', 'notes', '## Chart Legibility\nKeep chart containers opaque, label axes directly, and use tabular numerals.', NULL, '', 18, false, 1),
    (l7, m5, 'North Star Metrics & Cohorts', 'video', '## Growth Loops\nIdentify activation friction and track weekly cohort retention.', NULL, '', 20, true, 1)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.course_enrollments (id, user_id, course_id, access_type, progress_pct, last_accessed_at) VALUES
    (en_py, u_maya, c_python, 'one_time', 67, now() - interval '2 hours'),
    (en_gr, u_maya, c_growth, 'monthly', 50, now() - interval '1 day')
  ON CONFLICT (user_id, course_id) DO NOTHING;

  INSERT INTO public.lesson_progress (enrollment_id, lesson_id, is_completed, completed_at) VALUES
    (en_py, l4, true, now() - interval '3 days'),
    (en_py, l6, true, now() - interval '1 day')
  ON CONFLICT (enrollment_id, lesson_id) DO NOTHING;

  INSERT INTO public.transactions (user_id, course_id, amount_cents, currency, pricing_type, payment_method, gateway_reference, status, metadata) VALUES
    (u_maya, c_python, 4900, 'USD', 'one_time', 'card_visa_4242', 'ss_txn_2026_001', 'succeeded', '{"brand":"Visa","last4":"4242"}'::jsonb),
    (u_maya, c_growth, 1900, 'USD', 'monthly', 'card_visa_4242', 'ss_txn_2026_002', 'succeeded', '{"brand":"Visa","last4":"4242","cycle":"monthly"}'::jsonb)
  ON CONFLICT (gateway_reference) DO NOTHING;
END $$;

-- Sample Communities, Exchanges, Sessions, Conversations & Notifications
DO $$
DECLARE
  u_maya uuid := '11111111-1111-4111-8111-111111111101';
  u_liam uuid := '11111111-1111-4111-8111-111111111102';
  u_priya uuid := '11111111-1111-4111-8111-111111111103';
  u_alex uuid := '11111111-1111-4111-8111-111111111104';
  u_sam uuid := '11111111-1111-4111-8111-111111111105';
  comm1 uuid := '66666666-6666-4666-8666-666666666601';
  comm2 uuid := '66666666-6666-4666-8666-666666666602';
  comm3 uuid := '66666666-6666-4666-8666-666666666603';
  p1 uuid := '77777777-7777-4777-8777-777777777701';
  p2 uuid := '77777777-7777-4777-8777-777777777702';
  req1 uuid := '88888888-8888-4888-8888-888888888801';
  req2 uuid := '88888888-8888-4888-8888-888888888802';
  conv1 uuid := '99999999-9999-4999-8999-999999999901';
  s_react uuid;
  s_python uuid;
  s_marketing uuid;
  s_uiux uuid;
BEGIN
  SELECT id INTO s_react FROM public.skills WHERE slug = 'react';
  SELECT id INTO s_python FROM public.skills WHERE slug = 'python';
  SELECT id INTO s_marketing FROM public.skills WHERE slug = 'marketing';
  SELECT id INTO s_uiux FROM public.skills WHERE slug = 'uiux';

  INSERT INTO public.communities (id, owner_id, slug, name, description, category, visibility, rules_markdown, member_count) VALUES
    (comm1, u_maya, 'react-typescript-guild', 'React & TypeScript Guild', 'Peer code reviews, architecture clinics, and component pattern discussions.', 'Programming', 'public', '1. Be constructive in code reviews.\n2. Share reproducible snippets.\n3. Credit collaborators.', 428),
    (comm2, u_sam, 'ui-ux-critique-circle', 'UI/UX Critique Circle', 'Weekly Figma design critiques, accessibility audits, and portfolio feedback.', 'Design', 'public', '1. Give actionable design feedback.\n2. Respect work-in-progress explorations.', 312),
    (comm3, u_priya, 'saas-growth-lab', 'SaaS Growth Lab', 'Invite-conscious peer group dissecting funnel analytics and retention experiments.', 'Marketing', 'private', '1. Keep shared metrics confidential.\n2. Share learnings from each test.', 145)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.community_members (community_id, user_id, role, status) VALUES
    (comm1, u_maya, 'owner', 'active'),
    (comm1, u_liam, 'member', 'active'),
    (comm1, u_alex, 'moderator', 'active'),
    (comm2, u_sam, 'owner', 'active'),
    (comm2, u_maya, 'member', 'active'),
    (comm3, u_priya, 'owner', 'active')
  ON CONFLICT (community_id, user_id) DO NOTHING;

  INSERT INTO public.community_posts (id, community_id, author_id, title, body, post_type, like_count, comment_count) VALUES
    (p1, comm2, u_sam, 'Best practices for tokenizing Figma variables', 'Start with semantic surface/text tokens before adding component-level overrides so light and aurora themes remain consistent.', 'discussion', 18, 1),
    (p2, comm1, u_alex, 'Weekly Python & React peer code review thread', 'Drop your PRs or interactive state machine challenges below for a 15-minute async review!', 'discussion', 12, 0)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.community_comments (post_id, author_id, body) VALUES
    (p1, u_maya, 'Completely agree — keeping status badges tied to semantic surface tokens saved us hours during QA.')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.community_events (community_id, host_id, title, description, starts_at, duration_minutes, meeting_link, rsvp_count) VALUES
    (comm2, u_sam, 'Live Portfolio & Design System Critique', 'Bring one case study or component library to review together.', now() + interval '2 days', 60, 'https://meet.skillsphere.dev/critique-circle', 24),
    (comm1, u_alex, 'Type-Safe Component Architecture Workshop', 'Hands-on session comparing patterns across React and Svelte.', now() + interval '4 days', 75, 'https://meet.skillsphere.dev/ts-guild', 31)
  ON CONFLICT DO NOTHING;

  INSERT INTO public.exchange_requests (id, sender_id, receiver_id, offered_skill_id, wanted_skill_id, compatibility_score, message, status, responded_at) VALUES
    (req1, u_maya, u_liam, s_react, s_python, 92, 'Hi Liam! I would love to trade React & UI/UX sessions for Python data pipeline mentoring.', 'accepted', now() - interval '2 days'),
    (req2, u_priya, u_maya, s_marketing, s_react, 87, 'Hey Maya, happy to share SaaS growth analytics frameworks while learning React hooks with you!', 'pending', NULL)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.sessions (exchange_request_id, mentor_id, learner_id, skill_id, title, scheduled_at, duration_minutes, meeting_link, status) VALUES
    (req1, u_liam, u_maya, s_python, 'Async Python & Data Pipelines', now() + interval '6 hours', 45, 'https://meet.skillsphere.dev/session-py-101', 'upcoming'),
    (req1, u_maya, u_liam, s_react, 'React Component Composition Critique', now() + interval '26 hours', 45, 'https://meet.skillsphere.dev/session-react-102', 'upcoming'),
    (req1, u_liam, u_maya, s_python, 'Python Environment Setup & Pandas Intro', now() - interval '5 days', 60, 'https://meet.skillsphere.dev/session-py-100', 'completed')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.conversations (id, type, last_message_at) VALUES
    (conv1, 'direct', now() - interval '15 minutes')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.conversation_participants (conversation_id, user_id) VALUES
    (conv1, u_maya),
    (conv1, u_liam)
  ON CONFLICT (conversation_id, user_id) DO NOTHING;

  INSERT INTO public.messages (conversation_id, sender_id, body, created_at) VALUES
    (conv1, u_liam, 'Hey Maya! Ready for our Python & APIs session later today?', now() - interval '25 minutes'),
    (conv1, u_maya, 'Yes! I prepared two sample datasets and a few React questions for our next swap.', now() - interval '15 minutes')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.notifications (user_id, category, title, body, entity_type, entity_id, action_url, is_read, created_at) VALUES
    (u_maya, 'skill_exchange', 'New Exchange Request from Priya Patel', 'Priya Patel wants to exchange Digital Marketing for React.js (87% match).', 'exchange_request', req2, '/requests', false, now() - interval '1 hour'),
    (u_maya, 'messages', 'New message from Liam Chen', 'Hey Maya! Ready for our Python & APIs session later today?', 'conversation', conv1, '/messages', false, now() - interval '15 minutes'),
    (u_maya, 'academy', 'Course progress milestone', 'You reached 67% in Python Programming & Data Visualization.', 'course', '22222222-2222-4222-8222-222222222202', '/my-learning', true, now() - interval '1 day')
  ON CONFLICT DO NOTHING;

  INSERT INTO public.moderation_reports (reporter_id, target_type, target_id, reason, details, status) VALUES
    (u_alex, 'post', p2, 'Off-topic promotional link', 'Please check external link posted in thread comments.', 'pending')
  ON CONFLICT DO NOTHING;
END $$;

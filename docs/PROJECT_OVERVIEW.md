# SkillSphere — Project Overview

## 1. Introduction
**SkillSphere** (*Learn. Teach. Exchange. Grow.*) is a full-stack peer-to-peer skill exchange, structured online learning, and community platform. Built as a unified monorepo with Svelte 5, Express.js, Socket.io, and Supabase, it allows any registered user to learn new skills, mentor peers, publish courses, and collaborate in topic-focused communities from a single account.

## 2. Problem Statement
- **High cost of structured learning:** Many learners cannot afford recurring subscriptions across multiple single-purpose course platforms.
- **Lack of reciprocal peer mentoring:** Traditional Q&A forums and social networks do not match learners based on complementary, bidirectional teaching and learning goals.
- **Fragmented workflows:** Switching between separate tools for partner discovery, scheduling, course study, community discussion, and real-time chat reduces engagement.

## 3. Objectives
- Enable **one-account multi-capability** participation (learner, mentor, and course creator) without rigid role silos.
- Provide **objective, explainable partner matching** using bidirectional Cosine Similarity over weighted offered and wanted skill vectors.
- Combine **1-on-1 skill exchange** with **SkillSphere Academy** (structured courses) and **SkillSphere Communities** (group discussions and workshops).
- Support **real-time communication** (Socket.io chat, online presence, typing indicators, live notifications) and **administrative governance** (moderation, user status, transaction auditing).

## 4. Proposed Solution
SkillSphere models each user's expertise and learning priorities as weighted vectors, computes reciprocal compatibility scores, and provides end-to-end workflows for proposing exchanges, scheduling sessions, taking or publishing Academy courses, and collaborating in real time.

## 5. Target Users
- **Students & Self-Directed Learners** seeking peer mentoring and structured courses.
- **Practitioners & Mentors** willing to teach their strengths in exchange for learning new domains.
- **Course Creators** building and publishing multi-module curricula.
- **Platform Administrators** overseeing moderation, user safety, and transaction records.

## 6. Project Scope
- **Included (Implemented):** 26-page Svelte 5 SPA, Express `/api/v1/*` REST API, Supabase PostgreSQL schema with RLS & Storage, Cosine Similarity matching engine, Socket.io real-time chat & notifications, demo course checkout, and Admin Console.
- **Out of Scope / Future:** Live payment processor webhooks (Stripe) and embedded WebRTC video rooms.

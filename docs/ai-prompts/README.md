# AI Prompt Logs

This directory captures agent interaction history, prompts, and generated code revisions for ELCE (Agentic Software Development evaluation).

## Phase 1 - MVP

- Agent: Cline (VS Code)
- Date: 2026-10-30
- Stack: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Prisma 6 (SQLite), JWT auth (bcryptjs + jsonwebtoken)

### Key prompts / iterations

1. Scaffold Next.js app with TypeScript, Tailwind, ESLint, App Router, src dir.
2. Install Prisma, bcryptjs, jsonwebtoken, zod, react-hook-form, etc.
3. Design Prisma schema: User, CraftProject, Material, Tool, Step, Like, Comment.
4. Implement auth API (register/login/logout/me) with httpOnly JWT cookie.
5. Implement project CRUD, like toggle, comments, user profile APIs.
6. Build UI: home feed with filters, auth pages, project detail, create/edit forms, profile.
7. Fix build issues: JSX unclosed tags, Suspense wrappers for useParams, remove unsupported dynamic export under cacheComponents.

### Token/cost tracking

To be recorded per SDLC phase by the project owner. This file is a placeholder for traceability (NFR-01).
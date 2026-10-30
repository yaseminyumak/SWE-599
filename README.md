# ELCE - "A world made by hand"

Niche social platform for craft enthusiasts, makers, and creative businesses.

## Stack

- Next.js 16 (App Router, TypeScript)
- Tailwind CSS v4
- Prisma 6 + SQLite
- JWT-based auth (bcryptjs + jsonwebtoken)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment (`.env`):

   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="change-me-in-production"
   ```

3. Run migrations:

   ```bash
   npx prisma migrate dev
   ```

4. Start dev server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

## Scripts

- `npm run dev` - development
- `npm run build` - production build
- `npm run start` - start production
- `npm run lint` - lint

## Features (Phase 1 MVP)

- User authentication & profiles
- Craft project publishing with category & media
- Structured material & tool lists
- Ordered step-by-step instructions
- Likes & comments
- Search & category filtering

## Agentic evaluation

Prompt history and revisions are tracked in `docs/ai-prompts/`. Token/cost metrics should be recorded per SDLC phase.

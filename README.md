# ELCE — “Ellerimizle güzelleşen bir dünya.”

Social platform for craft enthusiasts, makers, and creative businesses.

- **Master's Capstone Project:** Performance Evaluation of Agentic Software Development
- **Course:** SWE 599 — Master's Capstone Project
- **Semester:** Fall 2026
- **Advisor:** Assoc. Prof. Atay Özgövde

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
   JWT_SECRET="replace-with-a-long-random-secret"
   ```

   Set `JWT_SECRET` to a long, random value; the application rejects a missing
   or blank secret. Changing it invalidates existing sessions.

3. Run migrations:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

   Apply the migrations before using authentication: logout revokes the active
   token in the database, and authenticated requests check for revocation.
   The Prisma schema includes the existing Phase 1 migration's tables and
   columns. Back up existing databases before applying schema changes and
   review generated migrations for destructive operations.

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
- `npm run seed:demo` - add example profiles and projects without replacing existing records
- `node --test tests/*.test.mjs` - run all Node.js 24 tests (auth, profiles, project creation, comment links, comment deletion, difficulty filtering, saved projects, and drafts)

## Features (Phase 1 MVP)

- User authentication & profiles with owner-editable biographies and profile images
- Public profiles showing available craft interests, follow counts, and published projects
- Following and unfollowing makers
- Craft project publishing with category, difficulty, & media
- Saving drafts, publishing, and unpublishing projects with owner-only draft visibility
- Owner-only project editing and deletion with confirmation
- Saving/bookmarking published projects and viewing them on the owner's private profile
- Structured material & tool lists
- Ordered step-by-step instructions
- Likes & comments (with commenter profile links and owner-only comment deletion)
- Search by project title, description, or material name, category filtering, and difficulty filtering

## Categories and localization

The interface is in Turkish; category values and API responses remain in English.
Existing projects keep their stored categories. In the UI, pottery maps to ceramics,
knitting and embroidery to yarn, woodworking to wood carving, jewelry to accessories,
painting to wood painting, and sewing to sewing/upcycling. Legacy `other` projects
are shown as "Diğer" under "Tümü" and retain their category when edited.

New registrations require a unique username, email, and password, with the
username used as the display name. Usernames are normalized to lowercase using
Turkish casing rules; they may contain letters, numbers, periods, underscores,
and hyphens. Existing accounts retain their names and may have no username. New
registration API requests must include a username, including requests using the
earlier name fields.

The discovery page lists published projects only and uses the existing projects API.
Search and category filters can be cleared together from the empty-results state.
When there are no projects and
no search or category filter is active, it shows a clearly labeled inspiration
board; these examples are not database records or interactive project cards.
The bundled editorial photographs are credited in the site footer and are used
under the Unsplash license. Profile, project, and step images can be uploaded as JPEG,
PNG, or WebP files of up to 10 MB per image. Previously saved image URLs remain
supported. Uploads are converted to WebP and stored
in the gitignored `data/uploads/` directory; back up this directory alongside
the database. Local storage requires a persistent, writable filesystem and is
not suitable for serverless deployments. Uploaded files are not automatically
deleted when a profile image is replaced or a project is edited or deleted.
Published projects can be saved and viewed in the owner's private saved-projects
list, and draft projects are restricted to their owner and can be published or
unpublished. Selecting craft interests is not yet implemented.

Publishing a project requires at least one image and one material with a
quantity. The first image is the cover. Material units, step titles, duration
in whole minutes, and difficulty are optional. Existing published projects
must meet the same cover and material requirements when edited.

The optional demo seed creates twenty clearly labeled example profiles and twenty
projects across different categories. Each project has a local cover image;
some also include step images. Example likes and comments give projects varied
interaction counts. The example profiles have no usable login password.
Re-running the seed adds missing example records and interactions without
overwriting existing records or deleting user data. Real interactions can
change the displayed counts.

## Agentic evaluation

[Benchmark results (v1.11)](.benchmark/results.md) compare 25 runs across five tasks. Coding duration and estimated cost each contribute up to 10 points.

The [OpenCode benchmark guide](.opencode/README.md) describes the agents,
manual workflow, fairness requirements, project conventions, and current
automation limitations. OpenCode loads it together with the
[benchmark instructions](.opencode/benchmark-instructions.md).

[Coding token usage and estimated cost](.benchmark/coding-tokens.md) documents the calculation,
verification script and model totals for TASK-0001 through TASK-0005.
The [per-run CSV](.benchmark/experiments/coding-tokens.csv) covers all 25 Coding runs.

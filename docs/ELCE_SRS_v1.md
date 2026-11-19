# Software Requirements Specification (SRS)

## ELCE — *A world made by hand.*

**Document Version:** 1.10<br>
**Date:** November 19, 2026<br>
**Course:** SWE 599 — Non-Thesis Master's Project  
**Author:** Yasemin Yumak  
**Primary Focus:** Performance Evaluation of Agentic Software Development  
**Status:** Baseline candidate for Phase 1 MVP

---

## Revision History

| Version | Date | Description |
|---|---|---|
| 1.0 | — | Initial SRS |
| 1.1 | November 16, 2026 | Defined the product scope, technical stack, localization strategy, visual identity, functional requirements, data model, and agent evaluation metrics. |
| 1.2 | November 16, 2026 | Clarified the brand and visual requirements; refined the color hierarchy and category labels; added saved projects, project metadata, draft publishing, UI states, accessibility, verification criteria, and traceability guidance. |
| 1.3 | November 18, 2026 | Aligned craft category labels and identifiers with the application and moved agent evaluation records to the OpenCode benchmark workflow. |
| 1.4 | November 18, 2026 | Replaced the free-versus-paid comparison with an OpenCode model comparison and aligned task traceability with the benchmark workflow. |
| 1.5 | November 18, 2026 | Added the agreed weighted evaluation framework and mandatory acceptance gate; aligned the baseline wording with all candidates and linked the approved scorecard. |
| 1.6 | November 19, 2026 | Added GitHub Issue, candidate branch, and pull request traceability to the benchmark workflow. |
| 1.7 | November 19, 2026 | Clarified the independent variable and fixed Host, PM, and Quality roles in the model comparison. |
| 1.8 | November 19, 2026 | Selected Kimi K3 as the fixed Quality evaluator and documented its independence rationale and access verification. |
| 1.9 | November 19, 2026 | Added a pilot verification gate, strict anonymization, and required human audit and final-selection records outside the weighted score. |
| 1.10 | November 19, 2026 | Clarified that benchmark evidence is recorded per run and the selected implementation run is recorded separately from the model-level score. |

## 1. Introduction

### 1.1 Purpose

This Software Requirements Specification (SRS) defines the functional, non-functional, architectural, data, localization, and visual requirements for **ELCE**, a niche social platform dedicated to handicrafts.

This document serves two purposes:

1. It establishes a consistent product and implementation baseline for the development of the ELCE Phase 1 Minimum Viable Product (MVP).
2. It provides a standardized specification for evaluating and comparing AI coding models through OpenCode across selected Software Development Life Cycle (SDLC) tasks.

All participating agents shall receive the same baseline requirements and equivalent task-level acceptance criteria to support a fair comparison.

### 1.2 Product Scope

ELCE brings together craft enthusiasts and individual makers in a focused community where users can discover handmade creations, share their own projects, document the materials and tools they use, and publish step-by-step instructions.

**Phase 1 — Current MVP Scope**

The current release shall focus on the craft community and include:

- Guest browsing of public projects and maker profiles
- Individual user registration and authentication
- User profiles with biography, avatar, and craft interests
- Following and unfollowing makers
- Creating, editing, publishing, and deleting craft projects
- Project images, materials, tools, and ordered instructions
- Project duration and difficulty information
- Project discovery through categories and keyword search
- Liking and saving projects
- Commenting on projects
- Personal collections and interaction history

**Phase 2 — Future Roadmap (Out of Current MVP Scope)**

- **Workshops & Experiences:** Workshop discovery, event organization by businesses and independent instructors, participant management, reservations, and ticket sales.
- **Handmade Marketplace:** Maker storefronts, handmade product listings, product discovery, shopping cart, checkout, and C2C/B2C commerce.

Phase 2 capabilities shall not be implemented as functional features in the current MVP. The Phase 1 architecture and design system should, where reasonably practical, allow future extension without requiring a redesign of the existing core experience.

### 1.3 Product Vision and Brand Positioning

ELCE is more than a platform for showcasing handmade products. It is a place to share the passion, process, and knowledge behind every creation.

The product shall combine:
- The visual discovery experience of an image-led inspiration platform
- The editorial quality of an independent creative magazine
- The community interactions of a focused social network

The brand shall feel warm, creative, authentic, contemporary, inclusive, and accessible-premium.

**Brand name:** ELCE  
**Primary wordmark:** `elce`  
**Brand tagline:** *A world made by hand.*

The English tagline is an approved brand-language exception. All other user-facing interface content shall be in Turkish.

### 1.4 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|---|---|
| SRS | Software Requirements Specification |
| MVP | Minimum Viable Product |
| SDLC | Software Development Life Cycle |
| UI | User Interface |
| UX | User Experience |
| ORM | Object-Relational Mapping |
| CRUD | Create, Read, Update, Delete |
| Candidate | A coding model evaluated through the same OpenCode workflow under a neutral label |
| Maker / Creator | A registered user who publishes handmade projects |
| Project | A handmade creation documented with media, materials, tools, and instructions |

### 1.5 References

- ISO/IEC/IEEE 29148:2018, *Systems and software engineering — Life cycle processes — Requirements engineering*. This SRS uses the standard as general requirements-engineering guidance; it does not claim formal compliance or certification.
- Existing ELCE project repository conventions and approved technical decisions.
- Course requirements for SWE 599.

### 1.6 Document Overview

Section 2 describes the product context, user classes, operating environment, constraints, assumptions, and dependencies. Section 3 defines functional, interface, visual, and non-functional requirements. Section 4 describes the high-level data model. Section 5 defines verification and acceptance guidance. Section 6 describes agentic development evaluation and traceability.

---

## 2. Overall Description

### 2.1 Product Perspective

ELCE is a full-stack web application. The planned technology stack is:

- **Frontend:** Next.js (App Router), React, TypeScript
- **Styling:** Tailwind CSS
- **ORM:** Prisma
- **Database:** Relational database supported by the selected Prisma provider
- **Authentication:** Secure session-based authentication using `httpOnly` cookies or an equivalent secure approach
- **Media:** Image storage accessed through URLs; the storage provider shall be selected according to project infrastructure

The platform addresses the fragmentation of handicraft tutorials across general-purpose social networks by providing structured project data for materials, tools, media, and sequential crafting steps.

The implementation shall follow the existing repository structure and conventions. Agents shall not replace working infrastructure or introduce a different technology stack without an explicit project decision.

### 2.2 User Classes and Characteristics

**2.2.1 Guest Visitors (Unauthenticated)**

Guests shall be able to:
- Browse public project listings
- Filter projects by craft category
- Search public projects by keyword
- View public maker profiles
- View project details, materials, tools, instructions, and existing comments

Guests shall be prompted to sign in or register when attempting an authenticated action such as liking, saving, following, or commenting.

**2.2.2 Registered Users / Individual Makers (Authenticated)**

Registered users shall be able to:
- Manage their account and profile
- Select craft interests
- Follow and unfollow other users
- Create, edit, publish, and delete their own projects
- Save projects to a personal collection
- Like and unlike projects
- Post comments
- View their own published projects, saved projects, likes, and comment history

### 2.3 Operating Environment

- The application shall support current versions of Chrome, Safari, Firefox, and Edge.
- The application shall render on desktop, tablet, and mobile web viewports.
- The interface shall be responsive and usable with touch and pointer input.
- The application shall use the project's configured deployment environment and database provider.

### 2.4 Language and Localization Strategy

A strict separation shall be maintained between the technical language and the user-facing language.

**Development and Technical Language: English**

The following shall be written entirely in English:
- Backend code and business logic
- Prisma models, fields, and enum identifiers
- API routes and endpoint names
- Variables, functions, components, types, and interfaces
- Internal comments and technical documentation
- Git commit messages
- Internal error codes and system identifiers

**User-Facing Interface Language: Turkish**

All user-visible content shall be in natural, fluent Turkish, including:
- Navigation labels and page headings
- Buttons and calls to action
- Form labels and placeholders
- Category labels and filters
- Project and profile interface text
- Notifications and confirmation dialogs
- Validation, loading, empty, and error messages
- Authentication screens

Turkish characters (ç, ğ, ı, İ, ö, ş, ü) shall be used correctly. Literal, awkward translations shall be avoided.

Examples:

| English concept / internal meaning | Turkish UI label |
|---|---|
| Explore | Keşfet |
| Projects | Projeler |
| Categories | Kategoriler |
| Community | Topluluk |
| Sign In | Giriş Yap |
| Sign Up | Kayıt Ol |
| Search projects | Proje ara |
| Share your creation | Projeni Paylaş |
| Materials and tools | Malzemeler ve Araçlar |
| Step-by-step instructions | Adım Adım Yapılışı |
| Save | Kaydet |
| Like | Beğen |
| Comment | Yorum Yap |
| Follow | Takip Et |
| My Profile | Profilim |

**Brand-language exception:** The brand name `ELCE` / `elce` and the approved tagline *A world made by hand.* may remain in English. This exception does not apply to navigation, headings, buttons, forms, or other interface copy.

The implementation should avoid hard-coding user-facing strings throughout components where a centralized localization structure is practical. This will support additional languages in a future phase.

### 2.5 Design and Implementation Constraints

- The current MVP shall not include workshop booking, ticketing, or marketplace checkout.
- The user-facing UI shall be Turkish; technical identifiers shall be English.
- The visual identity shall follow the approved ELCE palette and typography.
- Existing repository architecture and working functionality shall be preserved unless a change is explicitly agreed.
- The application shall not present non-functional controls as if they were working features.
- External services, credentials, and secrets shall not be hard-coded into client-side code.

### 2.6 Assumptions and Dependencies

- Users have access to a modern web browser and an internet connection.
- The application has access to a configured relational database.
- A media storage solution is available or will be configured for project and profile images.
- Email delivery, password recovery, and third-party authentication are not assumed unless explicitly implemented and configured.
- Seed or demonstration content may be used for evaluation, but it shall be clearly distinguishable from real user-generated content where necessary.
- External image sources and assets shall be used in accordance with their licensing and usage conditions.

---

## 3. Specific Requirements

### 3.1 Functional Requirements

#### 3.1.1 Authentication and User Profile Management

- **FR-01 — User Registration:** The system shall allow a visitor to register with a unique username, email address, and password. The system shall validate required fields and reject duplicate usernames or email addresses.
- **FR-02 — User Login and Logout:** The system shall allow registered users to authenticate securely and log out. Authentication state shall be maintained using secure session handling, such as `httpOnly` cookies.
- **FR-03 — Public User Profile:** The system shall provide a public profile page displaying the user's username, avatar (or a designed fallback), biography, selected craft interests, follower/following counts, and published projects.
- **FR-04 — Profile Management:** Authenticated users shall be able to view and edit their own biography and profile information.
- **FR-05 — Avatar Management:** Authenticated users shall be able to upload or update a profile image. If no image is provided, the interface shall display a consistent avatar placeholder.
- **FR-06 — Craft Interest Selection:** Authenticated users shall be able to select and update multiple preferred craft categories. Selected interests shall be displayed on their profile.
- **FR-07 — User Follow System:** Authenticated users shall be able to follow and unfollow other users. The system shall prevent a user from following themselves and shall update follower/following counts consistently.
- **FR-08 — Interaction History:** Authenticated users shall be able to view their previously liked projects and posted comments in dedicated profile sections, with links to the related projects.

#### 3.1.2 Craft Project Publishing and Management

- **FR-09 — Create Project:** Authenticated users shall be able to create a craft project with the following information:
  - Title
  - Description
  - Primary craft category
  - One cover image and optional additional project images
  - Materials, each with a name and optional quantity and unit
  - Tools, each with a name
  - Ordered instructions, each with a step number, instruction text, optional title, and optional image
  - Optional estimated duration
  - Optional difficulty level

- **FR-10 — Edit Project:** A project owner shall be able to update their own project. Users shall not be able to edit projects owned by other users.
- **FR-11 — Delete Project:** A project owner shall be able to delete their own project. The interface shall request confirmation before a destructive action.
- **FR-12 — Project Publication State:** The system shall support at least `DRAFT` and `PUBLISHED` project states. Draft projects shall be visible only to their owner. Published projects shall be available to guests and registered users according to the public access rules.
- **FR-13 — Project Detail View:** Selecting a project shall open a dedicated detail page displaying its cover media, title, description, author information, category, materials, tools, ordered instructions, optional duration and difficulty, and comments.
- **FR-14 — Project Media Ordering:** The system shall preserve the order of project images and step images as provided by the project owner.
- **FR-15 — Project Ownership:** Only the authenticated project owner shall be allowed to edit, publish, unpublish, or delete that project.

#### 3.1.3 Discovery, Search, and Categorization

- **FR-16 — Category Filtering:** Users shall be able to filter public projects using the predefined craft categories listed in Section 3.1.4.
- **FR-17 — Keyword Search:** Users shall be able to search public projects by title, description, and material names through a search interface.
- **FR-18 — Discovery Sorting:** The discovery page shall provide at least a default listing of published projects. Additional sorting such as newest-first may be implemented if supported by the project schedule and data model.
- **FR-19 — Empty Search Results:** When no projects match a search or filter, the system shall display a helpful Turkish empty state and a way to clear the active filters.

#### 3.1.4 Craft Categories

The backend shall use stable English category string identifiers. The frontend shall display the corresponding Turkish labels.

| Category identifier | Turkish UI label |
|---|---|
| Empty filter (not a project category) | Tümü |
| `wood-painting-dekopaj` | Ahşap Boyama & Dekopaj |
| `ceramics-clay` | Seramik & Kil Sanatları |
| `yarn-knitting` | İplik & Örgü Sanatları |
| `wood-carving-carpentry` | Ahşap Oyma & Marangozluk |
| `paper-print` | Kağıt & Baskı Sanatları |
| `jewelry-accessory` | Takı & Aksesuar Tasarımı |
| `candle-soap-natural` | Mum, Sabun & Doğal Yaşam |
| `sewing-upcycling` | Dikiş & İleri Dönüşüm |
| `resin-glass-decor` | Reçine, Cam & Ev Dekorasyonu |

Tümü is a discovery filter and shall not be stored as a project category.
Existing projects with legacy category values shall retain their stored values;
the interface shall continue to display their mapped labels, including Diğer
for legacy `other` projects.

#### 3.1.5 Social Engagement and Personal Collections

- **FR-20 — Like Toggle:** Authenticated users shall be able to like and unlike published projects. The displayed like count shall reflect the persisted state.
- **FR-21 — Comments:** Authenticated users shall be able to post comments on published projects. Users shall be able to view existing comments in chronological order.
- **FR-22 — Save Project:** Authenticated users shall be able to save and unsave published projects to a personal collection.
- **FR-23 — Saved Projects:** Authenticated users shall be able to view their saved projects in a dedicated profile section.
- **FR-24 — Unique Interactions:** The system shall prevent duplicate like records and duplicate saved-project records for the same user and project.
- **FR-25 — Authentication Prompt:** When a guest attempts to like, save, follow, or comment, the system shall present a Turkish prompt to sign in or register.
- **FR-26 — Comment Ownership:** A user shall not be able to impersonate another user when posting a comment. Comment author identity shall be derived from the authenticated session.

### 3.2 External Interface Requirements

#### 3.2.1 User Interface

- **UI-01 — Navigation:** The application shall provide consistent navigation to the primary Phase 1 areas: Keşfet, Projeler, Kategoriler, and Topluluk, where these destinations are implemented.
- **UI-02 — Authentication Navigation:** Guests shall see Giriş Yap and Kayıt Ol actions. Authenticated users shall see access to their profile and account actions.
- **UI-03 — Responsive Interface:** The interface shall adapt to desktop, tablet, and mobile viewport sizes without horizontal overflow or loss of core functionality.
- **UI-04 — Interaction Feedback:** Interactive elements shall provide visible hover, focus, active, disabled, and loading states as appropriate.
- **UI-05 — Form Feedback:** Forms shall display clear Turkish validation messages and submission success or failure feedback.
- **UI-06 — State Coverage:** Data-driven pages shall provide loading, empty, and error states.

#### 3.2.2 Software Interfaces

- Frontend-to-backend communication shall use documented application APIs or server actions consistent with the existing Next.js architecture.
- API payloads and database identifiers shall use English technical naming.
- The application shall validate input on the server, even when client-side validation is also provided.
- Database access shall be performed through Prisma or the repository's explicitly approved data-access layer.

#### 3.2.3 Media Interfaces

- The application shall support project cover images, additional project images, step images, and user avatars.
- Image upload interfaces shall communicate supported file types and size constraints once these are configured.
- The system shall handle unavailable or invalid image URLs with a visually consistent fallback.
- Image ordering shall be preserved.

### 3.3 Visual and UI/UX Requirements — Warm Earthy Minimalism

#### 3.3.1 Brand Aesthetic

- **UI-07 — Brand Aesthetic:** The interface shall embody **Warm Earthy Minimalism – Pink Earth**: warm, welcoming, organic, contemporary, and editorial.
- The product shall feel like a professionally art-directed creative platform, not a generic SaaS dashboard, generic social media clone, or default component-library template.
- The design shall balance editorial expression with usability and accessibility.

#### 3.3.2 Color System

The following palette shall be used consistently:

| Color | Hex | Intended use |
|---|---|---|
| Warm Cream | `#FAF5EF` | Main page background and neutral surfaces |
| Soft Blush | `#F5E3DF` | Selected section backgrounds and soft emphasis |
| Dusty Rose | `#D49A9B` | Primary brand color and selected primary actions |
| Rose Pink | `#C77C87` | Interactive accents and highlights |
| Warm Peach | `#E9B49F` | Secondary accents |
| Soft Terracotta | `#C77A60` | Occasional warm supporting accent |
| Berry Brown | `#70434B` | Primary typography and strong contrast |

- **UI-08 — Color Hierarchy:** Warm Cream shall be the predominant neutral background. Soft Blush shall be used selectively rather than as the full-page background everywhere.
- **UI-09 — No Green:** Green shall not be used in the brand palette or interface styling.
- **UI-10 — Contrast:** Text and interactive controls shall maintain sufficient contrast against their backgrounds. Brand colors shall not be used in combinations that reduce readability.

#### 3.3.3 Typography and Logo

- **UI-11 — Typography:** DM Serif Display shall be used for editorial headings and selected prominent titles. DM Sans shall be used for body text, navigation, buttons, labels, and UI controls.
- **UI-12 — Wordmark:** The primary brand wordmark shall use lowercase `elce` with an elegant editorial typographic character.
- **UI-13 — Handmade Detail:** The logo may incorporate a subtle handmade-inspired typographic detail. Literal craft-tool illustrations such as scissors, knitting needles, or yarn-ball symbols shall not be used as the primary logo.
- **UI-14 — Logo Variants:** A simplified brand mark suitable for favicon and compact mobile contexts shall be provided where practical.
- **UI-15 — Tagline:** The approved tagline *A world made by hand.* may appear in selected brand placements. Other user-facing content shall remain Turkish.

#### 3.3.4 Layout and Visual Composition

- **UI-16 — Editorial Layout:** Discovery and homepage layouts shall use a considered editorial composition with clear hierarchy, generous whitespace, and image-led project presentation.
- **UI-17 — Project Grid:** Project discovery may use a masonry or responsive editorial grid, provided card alignment, spacing, and image behavior remain visually consistent.
- **UI-18 — Component Styling:** The interface shall use restrained corner radii, subtle borders, limited soft shadows, and minimal line icons. Excessive pill-shaped controls, heavy shadows, and decorative gradients shall be avoided.
- **UI-19 — Consistency:** Navigation, cards, buttons, forms, filters, typography, spacing, and page layouts shall follow a reusable design system.

#### 3.3.5 Photography and Content Quality

- **UI-20 — Relevant Photography:** Images shall accurately represent the project title, description, and category.
- **UI-21 — Image Diversity:** Different sample projects shall use distinct and relevant images. The same image shall not be repeatedly reused to fill project cards.
- **UI-22 — Photography Direction:** Visuals should emphasize handmade objects, creative processes, natural light, warm shadows, organic textures, and authentic details.
- **UI-23 — Realistic Sample Content:** Demonstration content shall use plausible Turkish project titles, creator names, descriptions, materials, tools, and instructions. Lorem ipsum, meaningless counts, and generic placeholder copy shall not be used.
- **UI-24 — Asset Reliability:** Broken images and unavailable assets shall be handled with intentional fallback states rather than broken-image icons.

### 3.4 Non-Functional Requirements

#### 3.4.1 Software Quality

- **NFR-01 — Code Quality and Type Safety:** Frontend and backend code shall compile under the configured TypeScript checks without type errors. Code shall follow modular Next.js App Router conventions and the existing repository standards.
- **NFR-02 — Maintainability:** Repeated UI patterns and business logic shall be implemented using reusable components and appropriately separated modules.
- **NFR-03 — Performance:** Under the agreed local development seed workload, feed, profile, and search data operations should complete within 500 ms at the application data-query layer, excluding external network and image delivery latency. Measurement conditions shall be recorded.
- **NFR-04 — Responsive Performance:** The application shall remain usable on common mobile devices and shall avoid unnecessary large assets and avoidable client-side work.

#### 3.4.2 Security and Privacy

- **NFR-05 — Password Storage:** Passwords shall be securely hashed before database storage. Plain-text passwords shall never be stored.
- **NFR-06 — Authorization:** Protected operations shall validate authentication and resource ownership on the server.
- **NFR-07 — Session Security:** Session credentials shall be protected using secure cookie settings appropriate to the deployment environment, including `httpOnly`, `Secure` in production, and an appropriate `SameSite` policy.
- **NFR-08 — Input Validation:** User-supplied data shall be validated and safely handled on the server to reduce injection, malformed data, and unauthorized mutation risks.
- **NFR-09 — Data Exposure:** Private account data and draft projects shall not be exposed to unauthorized users.
- **NFR-10 — Secrets Management:** Credentials, API keys, and secrets shall be stored in environment configuration and shall not be committed to the repository or exposed in client bundles.

#### 3.4.3 Accessibility and Usability

- **NFR-11 — Keyboard Access:** Core navigation, forms, dialogs, and interactive controls shall be usable with a keyboard.
- **NFR-12 — Semantic Structure:** Pages shall use appropriate semantic elements, headings, labels, and accessible names.
- **NFR-13 — Readability:** Text shall remain legible across supported viewports, and forms shall have clear labels and instructions.
- **NFR-14 — Accessible Feedback:** Validation and status messages shall be perceivable and associated with the relevant controls where applicable.
- **NFR-15 — Touch Usability:** Interactive controls shall have practical touch target sizes on mobile devices.

### 3.5 Agentic Software Development Traceability and Evaluation

To compare the selected coding models objectively, all candidates shall work
against the same versioned SRS baseline and equivalent task descriptions. The
model used by Coding is the independent variable. Host and PM procedures shall
remain fixed; Quality is a fixed evaluator, not another candidate being
compared. Quality shall use **Kimi K3**
(`github-copilot/kimi-k3`, Moonshot AI), which is outside the five Coding
candidates and their Anthropic, OpenAI, and Google model families. This
selection avoids direct self-review and may reduce within-family bias, but it
does not eliminate reviewer judgment bias. Use the same evaluator model, review
prompt, rubric, and evidence format for every anonymized candidate. Verify
account access and the actual evaluator model in the pilot, after preparation
is complete and before scored runs; obtain user approval and disclose any
replacement rather than silently switching models.
Record and freeze the exact Quality model/provider ID and prompt/rubric versions.
The selected Coding models, evaluator rationale, and experiment schedule are
documented in the [time plan](timeplan.md).

- **NFR-16 — Prompt and Interaction Logging:** Prompts, agent response summaries, task outcomes, and relevant corrective iterations shall be recorded chronologically as part of the task and candidate records under `.benchmark/` (or a user-approved storage location). Records shall not contain secrets.
- **NFR-17 — Evaluation Evidence:** Each evaluated task shall have evidence of its outcome, such as build results, lint results, test results, screenshots, or documented manual verification.
- **NFR-18 — Baseline Consistency:** Agents shall not receive materially different functional requirements for equivalent comparison tasks. Any SRS change shall be versioned and recorded.
- **NFR-19 — Task Traceability:** Each benchmark task shall reference the relevant SRS requirement IDs and its acceptance criteria, be tracked in one approved GitHub Issue shared by all candidates, and link each candidate run's neutral branch and (when published) pull request.
- **NFR-20 — Human Review and Selection Traceability:** The same human
  reviewer shall audit each candidate's anonymized Quality findings before
  model identities are revealed and record each finding's disposition and
  evidence. After unblinding, the user shall record the selected candidate,
  the weighted-score winner, whether they match, the selected implementation
  `run_id`, the selection rationale, and explicit integration approval. Report
  these human decisions separately from the weighted model score; only verified
  defects count toward its defect component.

The following nine metrics shall be used for task-level evaluation:

1. **Token and Cost Efficiency:** Input/output token counts and financial cost per task, where available.
2. **Time Efficiency:** Wall-clock duration from the initial prompt to an accepted result.
3. **Task Success Rate (Correctness):** Percentage of tasks passing agreed build, lint, and test or smoke-test criteria without manual code correction.
4. **Iteration Count:** Number of corrective prompt rounds required to reach acceptance.
5. **Defect Rate:** Number and severity of syntax, runtime, visual, or integration defects introduced.
6. **Code Quality and Architecture:** Adherence to TypeScript safety, separation of concerns, and project conventions.
7. **Maintainability:** Readability, modularity, and ease of extending the generated implementation.
8. **Traceability:** Completeness of prompt logs, task references, and evaluation evidence.
9. **Human validation and selection:** Finding dispositions under blind candidate labels, final selected candidate and implementation run, selection rationale, and whether the choice matches the weighted-score winner. Report outside the weighted score.

For the weighted comparison, task success, code quality and maintainability,
introduced defects, time efficiency, and corrective iterations have maximum
weights of 35, 25, 15, 15, and 10 points respectively. A verified failure of a
mandatory acceptance criterion or check at the final evaluation after the agreed
corrective rounds yields a total of 0 for that run.
Infrastructure-blocked or insufficiently evidenced runs shall be reported
separately as `unknown`, not assumed to be failures. Token/cost and traceability
remain separate reporting metrics. The approved
[scorecard](benchmark-scorecard.md) specifies conversion and repetition
aggregation rules. Its version and task-specific inputs shall be frozen before
benchmark runs.

---

## 4. High-Level Data Model (Prisma Overview)

The following entities describe the logical Phase 1 data model. Exact field types, relation names, indexes, deletion behavior, and provider-specific details shall be finalized in the Prisma schema.

### 4.1 Core Entities

**User**
- `id`
- `username`
- `email`
- `passwordHash`
- `bio` (optional)
- `avatarUrl` (optional)
- `interests` (`Category[]`)
- `createdAt`
- `updatedAt`

**Follow**
- `id`
- `followerId`
- `followingId`
- `createdAt`
- Unique constraint: `[followerId, followingId]`
- A user shall not follow themselves.

**CraftProject**
- `id`
- `title`
- `description`
- `category` (string identifier; see Section 3.1.4)
- `mediaUrls` (ordered collection or equivalent normalized representation)
- `estimatedDuration` (optional)
- `difficulty` (optional enum, e.g. `BEGINNER`, `INTERMEDIATE`, `ADVANCED`)
- `status` (e.g. `DRAFT`, `PUBLISHED`)
- `authorId`
- `createdAt`
- `updatedAt`

**Material**
- `id`
- `name`
- `quantity` (optional)
- `unit` (optional)
- `projectId`

**Tool**
- `id`
- `name`
- `projectId`

**Step**
- `id`
- `stepNumber`
- `title` (optional)
- `instruction`
- `imageUrl` (optional)
- `projectId`
- Unique constraint: `[projectId, stepNumber]`

**Like**
- `id`
- `userId`
- `projectId`
- `createdAt`
- Unique constraint: `[userId, projectId]`

**SavedProject**
- `id`
- `userId`
- `projectId`
- `createdAt`
- Unique constraint: `[userId, projectId]`

**Comment**
- `id`
- `content`
- `userId`
- `projectId`
- `createdAt`
- `updatedAt` (if comment editing is supported)

### 4.2 Data Integrity and Access Rules

- Usernames and email addresses shall be unique.
- Follow relationships shall be unique per follower/following pair.
- A user shall not follow themselves.
- A user shall have at most one like per project.
- A user shall have at most one saved-project record per project.
- Project child records (materials, tools, and steps) shall remain associated with their parent project.
- Draft projects shall only be accessible to their owner.
- Project mutations shall enforce ownership at the server/API layer.
- Referential actions for deletion shall be explicitly defined in the Prisma schema and shall preserve data integrity.

### 4.3 Data Model Scope Notes

- Tümü is a UI filter and shall not be stored as a project category.
- Social media links are optional and are not required for the Phase 1 MVP data model.
- Workshop, ticket, order, payment, product listing, and marketplace entities are out of scope for this release.
- Project images may be represented as an ordered string collection or as a separate media entity. The implementation shall choose one approach consistently and preserve ordering.

---

## 5. Verification and Acceptance Criteria

Each requirement shall be verifiable through one or more of the following methods:

- **Inspection:** Review of source code, schema, UI, or configuration.
- **Demonstration:** Execution of the application and demonstration of the behavior.
- **Test:** Automated unit, integration, end-to-end, build, or smoke test.
- **Analysis:** Review of logs, measurements, or other technical evidence.

### 5.1 Minimum MVP Acceptance Checklist

The Phase 1 MVP shall be considered functionally acceptable when:

1. A visitor can browse published projects without signing in.
2. A visitor can search projects and filter them by category.
3. A visitor can open a project and inspect its materials, tools, and ordered instructions.
4. A visitor can view public maker profiles.
5. A visitor attempting an authenticated action is prompted to sign in or register.
6. A user can register, log in, and log out.
7. A user can edit their profile and craft interests.
8. A user can create a draft and publish a project.
9. A project owner can edit and delete their own projects.
10. A user cannot modify another user's project.
11. A user can like and unlike a project without creating duplicate likes.
12. A user can save and unsave a project and view their saved collection.
13. A user can post a comment and view existing comments.
14. A user can follow and unfollow another maker.
15. The interface is Turkish, except for the approved brand name and tagline.
16. The application uses the approved ELCE color palette and typography.
17. Core pages render and remain usable on desktop and mobile viewports.
18. Relevant loading, empty, error, validation, and success states are present.
19. The application passes the configured build and lint checks.
20. No Phase 2 workshop, ticketing, or marketplace purchasing flow is presented as an implemented MVP feature.

### 5.2 Visual Acceptance

Visual acceptance shall consider:
- Consistency with the Warm Earthy Minimalism – Pink Earth direction
- Correct use of the approved palette and typography
- Clear editorial hierarchy and generous whitespace
- Relevant, non-repetitive project imagery
- Realistic Turkish sample content
- Consistent navigation and reusable components
- Responsive behavior without broken layouts
- Visible interaction and form states

Visual evaluation evidence should include screenshots of the homepage, discovery page, project detail page, project creation flow, and profile page at agreed desktop and mobile viewport sizes.

### 5.3 Requirement Verification Matrix

| Requirement group | Minimum verification evidence |
|---|---|
| FR-01–FR-08: Authentication and profiles | Demonstration and relevant automated tests |
| FR-09–FR-15: Project management | CRUD tests, ownership tests, and UI demonstration |
| FR-16–FR-19: Discovery and search | Search/filter tests and UI demonstration |
| FR-20–FR-26: Social engagement | Interaction tests and UI demonstration |
| UI-01–UI-24: UI and visual requirements | Inspection and desktop/mobile screenshots |
| NFR-01–NFR-15: Quality, security, accessibility | Build/lint results, tests, code inspection, and manual checks |
| NFR-16–NFR-20: Agent evaluation | Prompt logs, task records, anonymized Quality reviews, human finding dispositions, and final selection record |

---

## 6. Project Evaluation and Change Management

### 6.1 SRS Baseline

Version 1.10 shall serve as the proposed baseline for equivalent candidate evaluation tasks.

Once the baseline is approved:
- The same SRS version shall be provided to all candidates.
- Equivalent tasks shall use the same requirement IDs and acceptance criteria.
- Any clarification or change shall be documented with a version number, date, and rationale.
- If a requirement changes during the experiment, all candidates shall be evaluated against the same updated baseline for comparable tasks.

### 6.2 Task-Level Traceability

Each implementation run should have an immutable record, with shared task and
experiment configuration recorded once in the experiment manifest. Record:
- Task identifier and title
- Candidate label and unique run ID
- Shared GitHub Issue number and URL
- Related SRS requirement IDs
- Prompt supplied to the agent
- Agent/tool, provider and exact model ID/version
- Fixed Quality evaluator model/provider ID and review prompt/rubric version
- Anonymized human finding dispositions, final selected candidate and run ID, score-winner match/mismatch, selection rationale, and integration approval
- Neutral candidate branch name and pull request URL, when published
- Start and end time
- Token and cost data, where available
- Build, lint, and test outcomes
- Number of corrective iterations
- Defects found and their severity
- Acceptance decision
- Relevant screenshots or logs

### 6.3 Scope Change Control

New features shall not be added to the Phase 1 baseline informally. Proposed changes shall be reviewed for:
- Product value
- Implementation effort
- Impact on existing requirements
- Impact on the agent comparison experiment
- Whether the feature belongs in Phase 1 or a future phase

---

## 7. Out-of-Scope Features

The following capabilities are explicitly excluded from the current MVP:

- Workshop creation and management
- Event reservations and ticket sales
- Business or instructor accounts with specialized permissions
- Marketplace product listings and storefronts
- Shopping cart and checkout
- Payment processing
- Order and shipment management
- Direct messaging, unless separately approved
- Recommendation algorithms or personalized ranking beyond basic discovery and sorting

These exclusions may be revisited in future product phases.

---

## 8. Open Decisions and Configuration Items

The following implementation details require confirmation in the project repository or by the project team. They shall not be silently assumed by an AI coding agent:

1. **Database provider:** Confirm the database engine and deployment configuration.
2. **Media storage:** Select and configure the image storage provider and define upload limits and allowed formats.
3. **Authentication implementation:** Confirm the chosen library or custom session implementation, session expiry, and password recovery approach.
4. **Pagination:** Confirm page-based or cursor-based pagination and default page size.
5. **Content moderation:** Define whether users can report projects/comments and whether moderation is required for the MVP.
6. **Comment management:** Confirm whether users can edit or delete their own comments.
7. **Project visibility:** Confirm whether an owner can unpublish a previously published project.
8. **Performance test conditions:** Define seed dataset size, test environment, and measurement method before using the 500 ms target for agent comparison.

Until these decisions are confirmed, agents shall preserve existing repository decisions and avoid introducing unsupported external dependencies.

---

**End of Document**

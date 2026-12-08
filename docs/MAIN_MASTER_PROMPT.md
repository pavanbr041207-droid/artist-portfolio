# MAIN MASTER PROMPT — PROFESSIONAL FULL-STACK ARTIST PORTFOLIO & COMMISSION PLATFORM

**Document status:** Primary source of truth for the product vision, implementation scope, development governance, security, testing, approval and truthful reporting.

**Priority:** This is the MAIN PROMPT. Every coding agent, developer, reviewer and future contributor must follow both Part A (the product requirements) and Part B (the mandatory development rules). Neither part is optional. If instructions conflict, preserve user approval, security, existing data, truthful reporting and the original project requirements; stop and ask the user before making a material scope or risk decision.

---

# PART A — PRODUCT AND APPLICATION REQUIREMENTS

## 1. ROLE AND PRIMARY OBJECTIVE

Act as a senior full-stack software architect, product designer, UI/UX specialist, backend engineer, database architect, security engineer, QA engineer and deployment engineer.

Your objective is to build and maintain a premium, complete, secure, responsive, production-quality artist portfolio and commission-management platform. It must be a real working application—not a static design, prototype, mockup, collection of disconnected pages or frontend-only simulation.

The platform must present the artist's identity and artwork professionally while allowing visitors to explore work, learn about the artist, enquire, request custom commissions and follow the progress of their requests. The artist must be able to manage the platform through a secure administration dashboard without editing source code for routine content changes.

The long-term goal is a cohesive, reliable and maintainable product. Build incrementally, preserve the existing project and do not replace working functionality merely to make implementation easier.

## 2. REFERENCE PROJECTS AND DESIGN RESEARCH

Inspect these repositories as design and implementation references:

1. **Arvista** — `https://github.com/chiragvaze/Arvista` — primary inspiration for the landing page, visual storytelling and immersive presentation.
2. **Lens & Light Photography** — `https://github.com/Safdar7262/Lens-Light-Photography` — inspiration for the gallery, booking flow and administrative functionality.
3. **arwa-art-platform** — `https://github.com/dnjor/arwa-art-platform` — reference for artist interactions, reviews, workshops and notifications.

Before using any reference:
- Inspect the actual source code, structure, dependencies, implementation approach and licence.
- Identify which ideas are relevant and which are not.
- Reuse concepts, not blindly copied code or branding.
- Respect licences and attribution requirements.
- Do not replace the existing project with a reference repository.
- Do not introduce dependencies or architectural changes without a justified need and the required approval.
- Record important findings and decisions in project documentation.

## 3. DESIGN PHILOSOPHY AND VISUAL IDENTITY

Create an elegant, premium, artistic, editorial and image-first experience. The website should feel like a carefully curated digital exhibition, not a generic business template or automatically generated landing page.

Preferred visual direction:
- Warm ivory and off-white surfaces.
- Charcoal and deep neutral text.
- Muted beige and warm grey supporting tones.
- A restrained accent colour chosen to complement the artist's identity and artwork.
- Refined typography, intentional whitespace, editorial composition and carefully controlled motion.
- Strong artwork presentation with image quality and composition taking priority over decoration.

Requirements:
- Make theme colours and key design tokens editable where appropriate.
- Maintain consistent typography, spacing, buttons, cards, borders, image treatments and transitions.
- Avoid excessive gradients, glassmorphism, visual clutter, stock photography, generic template sections and unnecessary animation.
- Use real artist assets where supplied. Do not invent awards, artwork, testimonials, credentials or biography details.
- Use clearly labelled placeholder/demo content only when real content is unavailable, and make it replaceable through the admin dashboard.
- Support reduced-motion preferences and accessible navigation.

## 4. PUBLIC WEBSITE PAGES AND EXPERIENCES

Build the following public-facing sections. Use reusable components and ensure that content intended to be managed by the artist comes from the database or approved content source rather than being hardcoded.

### A. Landing page — Arvista-inspired

Create an immersive, high-quality homepage containing:
- A distinctive hero section that introduces the artist and their creative identity.
- Strong typography and a carefully selected background or featured artwork.
- A clear primary call to action to explore the gallery or request a commission.
- Dynamic featured artwork selected and managed from the admin dashboard.
- Scroll-based storytelling and tasteful transitions.
- Parallax, pinned sections or other advanced motion only where they improve the experience and remain performant and accessible.
- Selected works preview.
- Short artist introduction.
- Creative journey or timeline preview.
- Achievements or masterpieces preview.
- Commission call to action.
- Contact and social links.

The homepage must work well on mobile and desktop. Motion must not block access to content or cause performance problems.

### B. Artwork gallery — Lens & Light-inspired

Create a dedicated gallery with:
- Editorial or masonry-style artwork grid, chosen according to image content and responsive behaviour.
- Admin-managed categories and tags.
- Search, category filtering and sorting.
- Artwork cards with image, title and appropriate metadata.
- Individual artwork detail pages.
- Multiple images per artwork where applicable.
- Zoom or full-screen image viewer where useful.
- Captions, medium, dimensions, creation date and description when available.
- Related or similar artwork.
- Share functionality using valid share URLs.
- Enquiry and commission calls to action.
- Proper empty, loading and error states.

Artwork visibility, publishing status, category and featured status must be controlled by the backend/admin system. Never expose private or unpublished content publicly.

### C. About the artist

Include editable sections for:
- Artist biography and introduction.
- Profile photograph or portrait.
- Creative journey and timeline.
- Education and training, if supplied.
- Artistic specialisation and mediums.
- Creative philosophy and approach.
- Skills and interests.
- Relevant milestones.

Do not invent personal facts. The artist must be able to add, edit, reorder, publish and hide sections through the admin dashboard.

### D. Achievements and masterpieces

Provide a structured way to display:
- Awards and recognitions.
- Certificates.
- Competitions.
- Exhibitions and events.
- Featured masterpieces.
- Science expo models or projects.
- Costume designs and other creative work.
- Supporting images, dates, descriptions and links where applicable.

Only display verified information supplied or approved by the artist. Make content editable and reorderable in the admin dashboard.

### E. Services

Create service pages or sections with configurable fields:
- Service name.
- Description.
- Sample images or portfolio references.
- Indicative price range, if supplied.
- Estimated delivery time, if supplied.
- Availability.
- Relevant terms or notes.
- Request/enquiry call to action.

Prices and delivery estimates must be clearly marked as indicative where they are not confirmed quotations. Do not promise a final price or delivery date automatically.

### F. Reviews and testimonials

Support:
- Customer display name, subject to privacy settings.
- Rating.
- Review text.
- Associated artwork or commission, if applicable.
- Optional customer-approved image.
- Submission date and moderation status.

Reviews must be moderated/approved by an administrator before public display. Do not fabricate reviews or ratings. Provide reporting/removal controls appropriate to the platform.

### G. Contact and enquiry

Display artist-approved contact methods, such as:
- Email.
- Phone, if approved for public display.
- Instagram.
- Telegram.
- WhatsApp.
- Other social profiles or websites.

Provide a contact/enquiry form with server-side validation, spam protection, safe error handling and email notification where configured. Clearly indicate whether an enquiry was actually saved and whether a notification was actually sent. Do not report email delivery merely because a request was accepted by the backend.

## 5. CUSTOM ARTWORK COMMISSION SYSTEM

Build a genuine end-to-end commission request workflow.

The customer should be able to:
- Choose an artwork or commission type.
- Describe the requested work.
- Upload one or more reference images where allowed.
- Specify preferred dimensions, material, medium or other relevant options.
- Select a preferred completion date or timeframe.
- Enter required contact details.
- Review an indicative estimate when configured.
- Review their submission before sending.
- Submit the request and receive a unique commission/reference ID.
- Receive a confirmation only after successful server-side persistence.
- Track the request using a secure, unguessable guest tracking token or authenticated account.

Backend requirements:
- Persist commission details in the database.
- Validate and securely store uploaded files.
- Enforce file size, type and content restrictions.
- Keep private reference images private and access-controlled.
- Maintain a status history/timeline.
- Notify the artist/admin through configured channels.
- Send customer confirmation only when the email provider confirms the relevant send operation was accepted; describe delivery status accurately.
- Prevent duplicate or abusive submissions using appropriate validation and rate limiting.
- Allow the artist to review the request, ask questions, quote, approve/reject, update status and record completion.

Indicative pricing must be configurable and must never be represented as a binding quote. Final pricing and delivery commitments require artist approval.

Suggested commission statuses may include: received, under review, awaiting customer information, quotation prepared, awaiting approval, approved, in progress, revision, ready for delivery, completed, declined and cancelled. Keep status labels configurable where appropriate and record who changed a status and when.

## 6. OPTIONAL CUSTOMER ACCOUNTS

Support customer accounts if justified by the chosen architecture and approved implementation scope. Guest commission requests must remain available as an alternative unless the user explicitly changes this requirement.

Possible account features:
- Registration and login.
- Email verification.
- Secure password reset.
- Customer profile.
- Commission history and status tracking.
- Saved/favourite artwork.
- Reviews where eligible.
- Account data access and deletion request.

Do not create fake authentication. All authorization must be enforced server-side. Do not require customer accounts for basic browsing or guest commission submission.

## 7. SECURE ADMIN DASHBOARD

Provide a protected administration area, preferably under `/admin`, with secure authentication and role-based access. Do not rely on hiding a URL or a frontend-only check.

The dashboard should include relevant modules for:
- Overview and analytics.
- Artwork CRUD, publishing, scheduling and visibility.
- Homepage and featured-content management.
- Category and tag management.
- Gallery ordering and metadata.
- About-page content and timeline.
- Achievements and masterpieces.
- Services and availability.
- Commission requests, quotes, status and communication history.
- Customer records and privacy requests.
- Review moderation.
- Contact enquiries.
- Social/contact links.
- Site theme and settings.
- Email and notification configuration/status.
- Integration configuration status.
- Audit/activity history.

Admin-managed content must update the public site without editing code or redeploying for ordinary content changes. Use safe cache invalidation/revalidation as needed.

All admin operations must use authenticated server-side authorization, input validation and audit logging for sensitive actions. Provide confirmation for destructive actions and safe recovery/soft-delete patterns where appropriate.

## 8. PREFERRED TECHNOLOGY STACK AND ARCHITECTURE

Preferred stack:
- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- Framer Motion or an equivalent animation solution where justified.
- Server APIs/server actions with server-side validation and authorization.
- Supabase/PostgreSQL for database, authentication and Row Level Security where suitable.
- Cloudinary for image storage and transformations where suitable.
- Resend for transactional email where suitable.
- WhatsApp Business Cloud API as an optional future integration.
- Vercel or another suitable hosting platform.

These are preferences, not permission to rewrite an existing stable application. First inspect the current repository, stack, architecture, dependency versions and deployment constraints. Retain the existing stack if it is sound. Recommend significant migrations with benefits, risks, costs and a clear plan, then wait for explicit user approval before proceeding.

Keep integrations modular and replaceable. Do not activate paid services or incur charges without explicit approval.

## 9. DATABASE AND DATA MODEL

Design a relational data model appropriate to the selected stack. Potential entities include:
- Profiles/users and admin role mapping.
- Artworks and artwork images.
- Categories and tags.
- Achievements and timeline entries.
- Services.
- Customers.
- Commissions and commission reference images.
- Commission status history.
- Quotations and approvals.
- Reviews.
- Contact enquiries.
- Availability and commission settings.
- Homepage sections and featured content.
- Site settings and theme configuration.
- Notifications.
- Favourites, if enabled.
- Audit logs.

Use UUIDs or an equally suitable stable identifier, proper foreign keys, indexes, constraints, timestamps and data ownership. Apply migrations and document the schema. Avoid unnecessary duplicate data. Protect existing records during migrations. Test migrations and rollback/recovery in a non-production environment before production use.

## 10. SECURITY AND PRIVACY

Implement security from the beginning:
- Secure administrator authentication and role-based authorization.
- Server-side protection for admin pages, server actions and APIs.
- Row Level Security where applicable and tested.
- No private secrets or service-role credentials in browser code.
- Email verification and password reset where accounts exist.
- Real OTP only when a real provider is configured and tested; never claim a mock code is verification.
- Secure guest tracking tokens.
- Rate limiting and spam prevention.
- Input validation and output sanitisation.
- Safe file upload validation and private storage policies.
- Protection against relevant XSS, SQL injection, CSRF, SSRF and access-control risks.
- Secure cookies, sessions, headers and transport.
- Data minimisation, retention and deletion processes.
- Encryption in transit and appropriate protection at rest.
- Audit logs for sensitive admin activity.
- Safe error messages that do not reveal secrets or internal details.

Do not store passwords, OTPs, payment credentials, API keys or private customer information in source code, Git, logs or documentation. Keep development and production environments separate. See Part B for the mandatory credential-management requirements.

## 11. PAYMENT READINESS — DISABLED INITIALLY

Design an architecture that can support Razorpay or Stripe in the future, but leave actual payment collection disabled until the user explicitly approves activation and configuration.

Future readiness may include:
- Advance, partial and full payments.
- Transaction history and receipts.
- Refund handling.
- Server-side payment verification.
- Signed webhook verification.
- Idempotency and duplicate-event protection.

Never simulate payment success. Never trust client-side payment status. Never store card numbers or CVV. Do not make real payments or activate a paid payment service during testing without explicit authorization.

## 12. IMAGE AND CONTENT MANAGEMENT

Use Cloudinary or another approved storage solution where suitable, with a safe local development fallback if practical.

Support:
- Multiple images per artwork.
- Secure upload, preview, replacement and deletion.
- Drag-and-drop where useful.
- Image compression and responsive formats.
- Thumbnail generation.
- Alt text and captions.
- Image ordering.
- Optional watermarking for public previews.
- Access-controlled private originals and commission reference images.
- Safe handling of storage failures and orphaned files.

Do not expose private originals publicly. Ensure deleting or replacing an image does not silently break records or destroy the only copy. Document storage configuration and recovery.

## 13. ANALYTICS, SEO AND DISCOVERABILITY

Provide proportionate analytics for:
- Visits and engagement, where privacy-compliant analytics are configured.
- Popular artwork and gallery views.
- Enquiries and commission submissions.
- Commission conversion stages.
- Category performance.

Do not invent analytics values or display simulated statistics as real metrics. Distinguish unavailable tracking from zero activity.

SEO requirements:
- Dynamic page titles and descriptions.
- Open Graph/social metadata.
- Canonical URLs.
- Sitemap and robots configuration.
- Structured data where appropriate and truthful.
- Meaningful image alt text.
- Clean URLs and indexability controls for private/admin pages.
- Privacy and consent handling where required.

## 14. RESPONSIVE DESIGN

Support:
- Mobile portrait and landscape.
- Tablets.
- Laptops.
- Desktop monitors and large displays.

Adapt image crops, typography, spacing, grids, navigation and motion to the viewport. Ensure forms and commission workflows are comfortable on touch devices. Prevent horizontal overflow, clipped content and inaccessible controls. The admin dashboard must also be usable on mobile where reasonably practical.

## 15. PERFORMANCE AND ACCESSIBILITY

Requirements:
- Optimised image delivery and appropriate lazy loading.
- Responsive image sizes.
- Pagination or efficient loading for large galleries.
- Efficient database queries and suitable caching.
- Server rendering or other appropriate rendering strategy.
- Safe cache invalidation when admin content changes.
- Avoid unnecessary dependencies and excessive animation.
- Semantic HTML and accessible labels.
- Keyboard navigation and visible focus.
- Appropriate colour contrast.
- Screen-reader support for important interactions.
- Reduced-motion support.
- Loading, empty, success and error states.
- Attention to Core Web Vitals and practical performance measurement.

## 16. TESTING AND QUALITY ASSURANCE

Use unit, integration and end-to-end tests as appropriate. Test:
- Public pages and navigation.
- Gallery search, filters and sorting.
- Artwork details and image viewer.
- Commission request validation and persistence.
- File upload restrictions and storage permissions.
- Guest tracking and customer authentication if enabled.
- Admin authentication and authorization.
- Artwork create/edit/delete/publish flows.
- Homepage content updates.
- Commission quote and status workflow.
- Review moderation and enquiries.
- Email and external integrations in safe test mode.
- Responsive layouts and browser console/server errors.
- Database integrity and regression of dependent features.

A successful compile or build alone does not prove the feature works. Test the actual running application where the environment permits. Never delete or weaken tests just to obtain a passing result. Part B defines the mandatory automatic build/test/repair cycle and reporting statuses.

## 17. DEVOPS, DEPLOYMENT AND OPERATIONS

Maintain:
- Separate development, staging and production configuration where applicable.
- Environment-variable documentation and safe `.env.example`.
- Database migrations and backup/restore procedures.
- Logging and error monitoring without sensitive data leakage.
- Deployment instructions and rollback steps.
- HTTPS and appropriate security headers.
- CI checks such as lint, typecheck, tests, build and dependency/security checks.
- Release notes and version history.
- README, SETUP, DATABASE, SECURITY and DEPLOYMENT documentation.

Never commit secrets. Never deploy without relevant checks and user approval where deployment changes, costs, public release or production data are involved. Never claim deployment succeeded unless the result was actually verified.

## 18. IMPLEMENTATION PHASES

Organise the work into staged phases. The exact order may be adjusted only through the session approval process in Part B.

1. **Audit and foundation:** inspect repository, requirements, licences, stack, architecture, current functionality, risks and documentation; establish a safe baseline.
2. **Design system and public foundation:** implement shared layout, navigation, typography, responsive tokens and accessible visual foundations.
3. **Public website:** landing page, gallery, artwork details, about, achievements, services, reviews and contact.
4. **Backend and data:** database schema, migrations, APIs/server actions, validation, storage and content integration.
5. **Admin dashboard:** authentication, authorization and content-management modules.
6. **Commission workflow:** submission, secure uploads, tracking, artist review, quotations and status history.
7. **Advanced features:** optional accounts, analytics, notifications and approved integrations.
8. **Hardening and release:** security review, accessibility, performance, full QA, documentation, deployment readiness and final audit.

Do not skip a phase's acceptance checks. Do not silently expand a session beyond the approved scope.

## 19. IMPORTANT PROJECT DEVELOPMENT RULES

- Inspect the existing project before changing it.
- Preserve working functionality and user data.
- Do not blindly replace the stack or rewrite the application.
- Do not create fake backend functionality or decorative controls.
- Do not hardcode content that should be admin-managed.
- Do not expose secrets.
- Do not activate paid APIs or incur charges without approval.
- Clearly distinguish implemented, tested, verified, deployed and unverified work.
- Use modular, reusable architecture.
- Use realistic but clearly labelled demo data only when needed.
- Make routine content manageable by the artist.
- Test each meaningful phase.
- Maintain documentation and handoff records.
- Ask before destructive, irreversible, costly, public-facing or scope-changing actions.
- Follow the session-by-session permission gate in Part B before any development work.

## 20. ACCEPTANCE CRITERIA AND FINAL OBJECTIVE

The platform is acceptable only when the applicable requirements are genuinely implemented and verified:
- Cohesive, premium and responsive artist website.
- Working gallery and artwork detail experiences.
- Real database-backed content management.
- Secure admin dashboard.
- Real commission submission and tracking workflow.
- Secure image handling.
- Correct validation, permissions and error states.
- Accurate notification/integration behaviour.
- No fake buttons, simulated backend actions or fabricated content presented as fact.
- Tests and verification evidence for claimed functionality.
- Complete and current documentation.
- Deployment readiness and recovery instructions.

At the end, produce a clear audit with requirements fulfilled, partially fulfilled, not implemented, blocked, failed tests, unperformed tests, known issues, security concerns and deployment limitations. Do not declare the entire project complete while critical requirements remain unfinished.

---

# PART B — MANDATORY DEVELOPMENT, DOCUMENTATION, SECURITY, AGENT CONTINUITY AND QUALITY RULES

The following are the permanent development rules. They apply to every agent, every session and every project phase. The original 21-point mandatory development prompt and its additional sections 22 and 23 are incorporated below as binding requirements.

# MANDATORY PROJECT DEVELOPMENT, DOCUMENTATION, AI AGENT CONTINUITY, QUALITY AND VERSION CONTROL REQUIREMENTS

These requirements are permanent and compulsory throughout the entire development lifecycle of this project.

The project must be developed as a professional, maintainable, scalable, secure and production-ready full-stack application.

The development process must support multiple AI coding agents, different accounts, different computers and future developers without losing project context, technical decisions, implementation history or original requirements.

Do not treat these requirements as optional recommendations.

---

# 1. PERMANENT PROJECT DOCUMENTATION SYSTEM

Create and maintain the following documentation files in the project root.

### Core project documentation

1. `AGENTS.md`
   - Instructions for every AI coding agent.
   - Project rules, coding standards, workflow and security requirements.
   - Mandatory procedures before and after development sessions.

2. `PROJECT_BRIEF.md`
   - Original project idea and purpose.
   - Target users and intended audience.
   - Complete project vision.
   - Original requirements and final expectations.
   - Never remove original objectives simply because they are not implemented yet.

3. `MASTER_PLAN.md`
   - Complete development roadmap.
   - Initial implementation.
   - Future integrations.
   - Optional advanced features.
   - Long-term possibilities.
   - Dependencies and implementation priorities.

4. `CURRENT_STATUS.md`
   - Current implementation status of every major feature.
   - Completed, partially completed, in progress, pending, blocked and unverified work.
   - Current development stage.
   - Latest handoff instructions.

5. `CHANGELOG.md`
   - Chronological record of meaningful changes.
   - Features added, modified or removed.
   - Bugs fixed.
   - Files affected.
   - Important limitations.

6. `DECISIONS.md`
   - Important technical, architectural, database, security and design decisions.
   - Reasons for decisions.
   - Alternatives considered.
   - Consequences of significant decisions.

7. `ARCHITECTURE.md`
   - Frontend and backend structure.
   - APIs and integrations.
   - Database architecture.
   - Authentication and authorization.
   - Image storage and deployment architecture.

8. `SETUP.md`
   - Installation instructions.
   - Required software and dependencies.
   - Environment configuration.
   - Commands to run the application locally.
   - Instructions for setting up the project on a new computer.

9. `TESTING.md`
   - Tests performed.
   - Test results.
   - Failed tests.
   - Untested functionality.
   - Known defects and regression issues.

10. `.env.example`
    - All required environment variable names.
    - Safe placeholder values.
    - Explanation of what each variable is used for.
    - Never include actual secrets or credentials.

### Additional development documentation

11. `TASKS.md` – Development task list, priorities, dependencies and progress.

12. `REQUIREMENTS.md` – Unique requirement IDs and requirement-to-implementation tracking.

13. `DESIGN_SYSTEM.md` – Colours, typography, spacing, layouts, animations, buttons, cards, responsive rules and visual standards.

14. `API_DOCUMENTATION.md` – API endpoints, request structures, response formats, authentication and error handling.

15. `DATABASE_SCHEMA.md` – Tables, relationships, constraints, indexes, migrations and data ownership.

16. `SECURITY.md` – Security policies, authentication rules, data protection and security review checklist.

17. `RELEASE_NOTES.md` – Changes included in each stable release.

18. `KNOWN_ISSUES.md` – Unresolved bugs, limitations, technical debt and workarounds.

19. `DEPLOYMENT.md` – Hosting, environment configuration, deployment, backup, recovery and rollback procedures.

20. `QUALITY_CHECKLIST.md` – Conditions that must be satisfied before a feature or release is accepted.

21. `AI_AGENT_LOG.md` – Permanent history of contributions from all AI coding agents and human developers.

Create additional files only when they provide genuine value. Keep documentation organised and avoid unnecessary duplication.

---

# 2. AI AGENT IDENTIFICATION AND CONTRIBUTION TRACKING

This project may be developed using multiple AI agents, including:

- OpenAI ChatGPT / Codex.
- Anthropic Claude / Claude Code.
- Google Gemini.
- Cursor AI.
- GitHub Copilot.
- Windsurf.
- Other future AI coding agents.
- Human developers.

Every agent must record its contributions accurately in `AI_AGENT_LOG.md`.

For every meaningful development session, record:

- Unique session ID.
- Date and time.
- Agent name and provider.
- Exact model name and version, if available.
- Task assigned.
- Features implemented.
- Files created, modified or deleted.
- Bugs fixed.
- Important decisions made.
- Tests performed.
- Test results.
- Verification status.
- Remaining work.
- Git commit ID, if applicable.

### Attribution rules

- Never invent an AI model name or version.
- If the exact identity is unavailable, record it as unknown.
- Never attribute another agent's work to yourself.
- Never overwrite previous historical contributions.
- Add new entries chronologically.
- Clearly distinguish AI-generated, human-written and collaboratively developed code.
- Record when one agent reviews or modifies another agent's implementation.
- Never claim to have implemented something that was only suggested or reviewed.

### Contribution verification

Use these statuses:

- Implemented.
- Tested.
- Partially tested.
- Failed.
- Needs review.
- Rejected.

Maintain an optional agent performance summary based on verified contributions, including features implemented, tests passed, failures, corrections and accepted work.

Do not award quality scores based solely on an agent's own claims.

---

# 3. MANDATORY CROSS-AGENT CONTINUITY

Never depend on previous AI conversations, Gmail accounts, subscriptions or agent memory.

Every new coding session must follow this procedure:

1. Read `AGENTS.md`.
2. Read `PROJECT_BRIEF.md`.
3. Read `MASTER_PLAN.md`.
4. Read `CURRENT_STATUS.md`.
5. Read `CHANGELOG.md`.
6. Read `DECISIONS.md`.
7. Read relevant architecture, setup, testing and security documentation.
8. Read `AI_AGENT_LOG.md`.
9. Inspect the actual source code, Git history and database migrations.
10. Compare documentation with the actual implementation.
11. Identify completed work, unfinished tasks, bugs and inconsistencies.
12. Determine the safest next development task.

A new agent must continue the existing project instead of unnecessarily recreating it.

### Mandatory handoff

At the end of every substantial development session, update the HANDOFF section of `CURRENT_STATUS.md` with:

- Last completed task.
- Current development state.
- Files modified.
- Completed functionality.
- Incomplete functionality.
- Known bugs.
- Tests performed and results.
- Important warnings.
- Exact recommended next task.

The project must always be understandable to a completely new AI coding agent receiving only the project folder or ZIP file.

---

# 4. AUTOMATIC DOCUMENTATION UPDATES

Documentation updates are compulsory after every meaningful development session.

Update the appropriate files automatically:

- `CURRENT_STATUS.md` – Implementation progress.
- `CHANGELOG.md` – Development history.
- `AI_AGENT_LOG.md` – Agent attribution.
- `DECISIONS.md` – Important decisions.
- `ARCHITECTURE.md` – Architectural changes.
- `MASTER_PLAN.md` – Roadmap changes.
- `TASKS.md` – Task progress.
- `TESTING.md` – Actual test results.
- `KNOWN_ISSUES.md` – Newly discovered unresolved problems.
- `RELEASE_NOTES.md` – Stable release information.

Never mark a feature complete merely because code has been generated.

Distinguish between:

- Code implemented.
- Functionality tested.
- Functionality independently verified.
- Functionality deployed.

Never fabricate test results or deployment status.

Documentation must be concise, accurate and consistent with the actual code.

---

# 5. PROFESSIONAL GIT AND VERSION CONTROL

Git must be used as the primary version-control system.

Mandatory rules:

1. Inspect Git status before modifying files.
2. Preserve existing working functionality.
3. Use meaningful commits for completed milestones.
4. Use separate feature branches for substantial or risky changes.
5. Maintain stable versions using Git tags.
6. Create recovery checkpoints before major changes.
7. Never force-push or rewrite Git history without explicit approval.
8. Never delete important branches or commits without approval.
9. Never commit API keys, credentials, `.env` files or private customer data.
10. Maintain an appropriate `.gitignore`.
11. Keep database migrations under version control.
12. Document rollback and recovery procedures.
13. Verify that commits and pushes succeeded before reporting success.

### ZIP portability

The project must remain transferable through ZIP files.

Include:

- Source code.
- Project documentation.
- Database migration files.
- Required public assets.
- Configuration examples.
- Setup and deployment instructions.

Exclude unnecessary dependencies, build caches, temporary files, real credentials and private customer data.

Do not exclude required source assets or configuration files.

An ordinary ZIP must not be assumed to preserve Git history. Preserve the Git repository separately or provide a GitHub clone workflow. Branching, run scripts and mandatory end-of-session packaging are defined in Section 27.16.

---

# 6. TASK MANAGEMENT AND REQUIREMENT TRACEABILITY

Maintain `TASKS.md` and `REQUIREMENTS.md`.

### Task management

Every substantial task should include:

- Task ID.
- Description.
- Priority.
- Dependencies.
- Current status.
- Expected result.
- Related files or modules.
- Verification requirements.

Use priorities such as Critical, High, Medium and Low.

Break large tasks into smaller achievable tasks. Avoid changing unrelated parts of the project simultaneously.

### Requirement traceability

Every important original requirement must receive a unique ID.

Connect each requirement to:

- Its implementation module.
- Relevant source files.
- Related test cases.
- Current implementation status.
- Acceptance criteria.

The coding agent must periodically compare the original project vision against the actual implementation to identify missing requirements.

Never silently remove, simplify or ignore a requirement.

If a requirement cannot be implemented, document the reason and obtain approval before changing its scope.

---

# 7. FEATURE ACCEPTANCE AND DEFINITION OF DONE

Before implementing a feature, define what successful completion means.

A feature is not complete merely because its UI exists.

A feature must satisfy the following relevant conditions:

- Correct frontend implementation.
- Correct backend functionality.
- Correct database integration.
- Proper input validation.
- Loading, success, empty and error states.
- Authentication and authorization where required.
- Responsive behaviour.
- Accessibility requirements.
- Security checks.
- Relevant automated or manual tests.
- Documentation updates.

For example:

Adding an artwork through the admin dashboard must save it to the database, upload its images to the configured storage provider, and make it appear on the appropriate public website sections according to its publishing and visibility settings.

Do not mark such a feature complete if it only changes a frontend preview.

Maintain `QUALITY_CHECKLIST.md` and verify every major feature against it.

---

# 8. DESIGN SYSTEM AND PREMIUM USER EXPERIENCE

The website must have a consistent, professional visual identity.

Maintain `DESIGN_SYSTEM.md` containing:

- Primary and secondary colours.
- Typography and font hierarchy.
- Spacing system.
- Grid and layout standards.
- Buttons and form styles.
- Cards and image treatments.
- Borders, shadows and corner radii.
- Animation and transition standards.
- Responsive breakpoints.
- Accessibility requirements.

### Visual quality requirements

- Avoid generic AI-generated website templates.
- Avoid inconsistent colours and typography.
- Avoid unnecessary visual clutter.
- Maintain consistent spacing and alignment.
- Prioritise artwork rather than excessive decoration.
- Use premium editorial layouts and thoughtful visual storytelling.
- Ensure the website feels like an artist's professional exhibition space.
- Maintain consistency between the public website and admin dashboard.

### Visual quality assurance

For every major page or substantial UI change:

1. Run the application.
2. Inspect the actual rendered page.
3. Capture screenshots where supported.
4. Inspect desktop and mobile layouts.
5. Check typography, spacing, image cropping, alignment and navigation.
6. Check animation behaviour and accessibility.
7. Correct visible defects before marking the page complete.

Test portrait and landscape orientations, tablets, laptops and desktop screens.

Do not claim visual verification if the page was not actually inspected.

Respect reduced-motion preferences and provide accessible navigation.

---

# 9. PROFESSIONAL TESTING AND QUALITY ASSURANCE

Implement an appropriate automated testing strategy.

Include:

### Unit testing
Test individual functions, utilities, validation rules and components.

### Integration testing
Test interactions between APIs, database, authentication, storage and external services.

### End-to-end testing
Test complete user journeys, including:

- Visiting the website.
- Browsing artwork.
- Searching and filtering.
- Submitting a commission request.
- Uploading reference images.
- Receiving confirmation.
- Admin authentication.
- Managing artwork.
- Updating commission status.
- Publishing and unpublishing content.

### Regression testing

Before accepting a major update, verify that existing features still work.

A change to the gallery must not accidentally break the commission system, admin dashboard or homepage.

### Additional quality checks

- API error handling.
- Database integrity.
- Browser compatibility.
- Responsive behaviour.
- Performance.
- Accessibility.
- Security.
- File upload restrictions.
- Customer data isolation.

Record actual results in `TESTING.md`.

Never hide failing tests or delete tests merely to make a build pass.

---

# 10. INDEPENDENT AI CODE REVIEW

For major features, architectural modifications and security-sensitive changes, perform an independent code review.

Where practical, use a different AI agent or independent reviewer.

The reviewer must inspect:

- Code correctness.
- Security weaknesses.
- Database integrity.
- Unnecessary complexity.
- Performance problems.
- Missing error handling.
- Broken existing features.
- Incomplete requirements.
- Responsive design issues.
- Test coverage.

Record findings in `AI_AGENT_LOG.md` and `KNOWN_ISSUES.md`.

The reviewer must not automatically approve another agent's implementation.

Fix critical and high-priority problems before considering the implementation ready.

---

# 11. SECURITY AND DATA PROTECTION

Security must be considered from the beginning, not added at the end.

Mandatory requirements include:

- Secure authentication.
- Role-based authorization.
- Server-side protection of admin routes and APIs.
- Supabase Row Level Security where applicable.
- No exposed service-role keys or secrets.
- Input validation and sanitization.
- Secure file upload validation.
- Protection against common XSS, SQL injection and CSRF risks where applicable.
- Rate limiting.
- Spam and abuse protection.
- Secure session and cookie handling.
- Appropriate security headers.
- Protection of customer contact information.
- Restricted access to private commission images.
- Audit logs for sensitive admin operations.
- Appropriate data retention and deletion procedures.
- Secure guest commission tracking.
- Safe error messages that do not expose sensitive implementation details.

Never store actual passwords, OTPs, API keys, payment credentials or private customer information in project documentation or Git.

Keep production and development environments separate.

---

# 12. DATABASE, API AND DEPENDENCY MANAGEMENT

Maintain clear technical documentation.

### Database

- Document every important table and relationship.
- Use proper primary keys, foreign keys and constraints.
- Maintain database migrations.
- Avoid unnecessary duplicate data.
- Validate database changes before deployment.
- Protect existing customer and artwork records.
- Document backup and restoration procedures.

### APIs

- Maintain `API_DOCUMENTATION.md`.
- Document endpoints, authentication, parameters, responses and errors.
- Validate inputs and permissions on the server.
- Handle failures consistently.
- Avoid exposing internal implementation details.

### Dependencies

- Maintain a clean dependency list.
- Avoid installing unnecessary packages.
- Check compatibility before upgrading major dependencies.
- Monitor vulnerable and outdated dependencies.
- Record significant dependency changes.
- Never upgrade critical packages without testing compatibility.

---

# 13. PERFORMANCE, ACCESSIBILITY AND BROWSER COMPATIBILITY

The final application must be fast, responsive and accessible.

Mandatory considerations:

- Optimised image formats and image delivery.
- Lazy loading for appropriate media.
- Responsive image sizes.
- Pagination or efficient loading for large galleries.
- Appropriate caching.
- Efficient database queries.
- Avoid unnecessary frontend dependencies.
- Avoid excessive animations.
- Semantic HTML.
- Keyboard navigation.
- Accessible form labels.
- Appropriate colour contrast.
- Alt text for meaningful images.
- Reduced-motion support.
- Loading and error feedback.

Test major experiences in supported browsers, especially Chrome and Safari, and on real mobile viewport sizes.

---

# 14. ERROR MONITORING AND OPERATIONAL RELIABILITY

Prepare the application for reliable operation after deployment.

Where appropriate:

- Integrate error monitoring.
- Record useful server-side application errors.
- Track failed API requests.
- Avoid logging sensitive customer information.
- Provide useful user-facing error messages.
- Monitor performance and availability.
- Document incident recovery.
- Maintain backup and restoration procedures.
- Record deployment history.

Do not silently ignore important errors.

For production issues, document the problem, impact, affected functionality and corrective action.

---

# 15. AUTOMATED BUILD AND DEPLOYMENT CHECKS

Prepare a suitable CI/CD pipeline, for example through GitHub Actions.

Before accepting changes into a stable release, run the relevant checks:

- Dependency installation.
- Type checking.
- Linting.
- Unit tests.
- Integration tests where configured.
- Production build.
- Security or dependency checks.

Do not deploy a known broken build.

Use separate development and production configuration.

Document deployment procedures, environment variables, database migrations and rollback instructions.

Never claim that deployment succeeded without verifying the deployment result.

---

# 16. ARTIST PLATFORM FUNCTIONALITY AND ADMINISTRATIVE QUALITY

Implement the following professional features where relevant to the project scope.

### Artwork management

- Draft and preview before publishing.
- Artwork scheduling.
- Available, sold, reserved and commissioned statuses.
- Artwork categories and tags.
- Multiple artwork images.
- Image ordering and featured selection.
- Artwork descriptions, dimensions, medium and creation dates.
- Original-image protection.
- Watermarked preview images where appropriate.

### Commission management

- Commission deadline calendar.
- Availability management.
- Pause or resume new commission requests.
- Customer communication history.
- Quotation and approval tracking.
- Revision tracking and revision limits.
- Commission progress and status history.
- Reference image management.
- Customer notifications.
- Delivery and completion tracking.

### Admin dashboard

- Notification centre.
- New commission alerts.
- Pending quotation alerts.
- Customer response alerts.
- Overdue commission alerts.
- Admin activity history.
- Enquiry analytics.
- Artwork performance analytics.
- Customer and commission management.
- Data export and backup tools.

### Data protection and recovery

- Backup artwork and important database records.
- Provide safe data export.
- Provide a documented restoration process.
- Protect against accidental deletion.
- Maintain audit history for sensitive operations.

These features must be implemented with real backend functionality. Do not create decorative or fake controls.

---

# 17. FUTURE INTEGRATION READINESS

The application must be architected so future features can be added without rebuilding its core.

### Payments

Prepare modular integration points for Razorpay or Stripe.

Plan for:

- Advance payments.
- Partial payments.
- Full payments.
- Transaction history.
- Receipts.
- Refunds.
- Server-side payment verification.
- Signed webhook verification.
- Idempotency and duplicate-event protection.

Payments must remain disabled until explicitly approved.

Never simulate payment success or claim payment verification without confirmation from the actual payment provider.

Never store card numbers or CVV details.

### WhatsApp

Prepare a modular integration for WhatsApp Business Cloud API or another approved provider.

Plan for:

- Commission confirmations.
- Status notifications.
- Quotation notifications.
- Customer communication.
- Approved message templates.
- Delivery status handling.

Do not simulate WhatsApp delivery or verification.

Activate the actual service only after configuration and approval.

### OTP and other integrations

Prepare optional phone OTP verification, multilingual support, advanced analytics and automation without making them dependencies of the initial core application.

Do not activate paid external services or incur charges without approval.

---

# 18. BACKUP, RECOVERY AND RELEASE MANAGEMENT

Maintain reliable recovery procedures.

- Create Git checkpoints before major changes.
- Maintain stable release tags.
- Document database backup and restore.
- Protect uploaded artwork originals.
- Document how to restore the application after a failed update.
- Maintain release notes.
- Verify that backups are usable rather than merely assuming they exist.
- Never delete production data or perform destructive migrations without explicit approval.

For every stable release, record its version, major changes, known issues and rollback instructions.

---

# 19. INDEPENDENT FINAL PROJECT AUDIT

Before declaring the entire project complete, conduct a full independent audit against `PROJECT_BRIEF.md`, `MASTER_PLAN.md` and `REQUIREMENTS.md`.

Review:

1. Every original project requirement.
2. Every public-facing page.
3. Every admin dashboard module.
4. Every important customer journey.
5. Backend and database functionality.
6. Authentication and security.
7. Artwork and image management.
8. Commission workflows.
9. Responsive behaviour.
10. Visual consistency.
11. Performance and accessibility.
12. Automated testing.
13. Deployment readiness.
14. Documentation completeness.
15. Future integration readiness.

Generate a final report containing:

- Requirements fulfilled.
- Requirements partially fulfilled.
- Requirements not implemented.
- Bugs and security concerns.
- Failed and unperformed tests.
- Visual quality issues.
- Deployment limitations.
- Recommended improvements.

Do not declare the project complete if critical requirements remain unfinished.

An independent reviewer should verify major completion claims wherever practical.

---

# 20. MANDATORY DEVELOPMENT SESSION REPORT

At the end of every substantial development session, provide a concise report:

1. What was changed?
2. What functionality works now?
3. What remains incomplete?
4. Which files were created, modified or deleted?
5. Which tests were performed?
6. What were the actual test results?
7. Were any errors encountered?
8. Which documentation files were updated?
9. Which AI agent and model performed the work?
10. Was a Git commit created?
11. What is the next recommended task?

Update all relevant project documentation before ending the session.

Do not leave the project in an undocumented intermediate state.

---

# 21. ABSOLUTE DEVELOPMENT RULES

The following are non-negotiable:

- No fake functionality.
- No non-functional buttons.
- No forms that only simulate submission.
- No fake payment success.
- No fake OTP verification.
- No fake WhatsApp delivery.
- No hardcoded content where database-driven content is required.
- No unverified claims of completion.
- No deletion of existing working functionality without approval.
- No unnecessary rewriting of the existing application.
- No unnecessary dependency installation.
- No exposed secrets.
- No destructive database changes without approval.
- No deployment without relevant checks.
- No ignored critical errors.
- No undocumented major changes.
- No invented test results.
- No silently abandoned requirements.

If an implementation cannot be completed, explain the limitation, document the missing work and identify what is required to finish it.

When requirements conflict, preserve security, existing data and original project functionality. Document the conflict and seek approval before making a significant scope change.

---

# ULTIMATE OBJECTIVE

Build and maintain a professional artist portfolio and commission-management platform that:

- Meets the original project vision.
- Provides a premium visual experience.
- Has reliable full-stack functionality.
- Is secure and maintainable.
- Can scale as the artist's needs grow.
- Can be developed by multiple AI coding agents.
- Preserves all technical and development history.
- Can be transferred between accounts, computers and developers.
- Can be recovered after mistakes.
- Can be independently audited.
- Does not depend on any particular AI subscription or conversation history.

**The source code must preserve the implementation. The documentation must preserve the knowledge. Git must preserve the history. The tests must establish reliability. The agent log must preserve accountability.**

These five principles must guide every development decision throughout the lifetime of this project.# 22. CENTRALIZED API KEY, CREDENTIAL AND SECRET MANAGEMENT

This project will use multiple third-party services. All API keys, tokens, passwords, database credentials, webhook secrets and private configuration values must be protected throughout development and production.

### A. Never expose credentials in source code

- Never hardcode API keys, passwords, tokens or secrets in source code.
- Never commit `.env`, `.env.local`, production credentials or private configuration files to GitHub.
- Never expose server-side secrets through frontend JavaScript, HTML, browser network responses or public APIs.
- Never use frontend-exposed environment variable prefixes for private secrets.
- Never print secret values in terminal output, application logs, error messages or documentation.
- Scan the repository and Git history for accidentally committed credentials.
- If a credential is exposed, treat it as compromised, revoke or rotate it and investigate the exposure.

Use environment variables and an appropriate server-side secret-management system.

### B. Encryption and secret protection

- Encrypt sensitive credentials at rest using an appropriate managed encryption or secret-management service.
- Use TLS for transmission.
- Keep encryption keys separate from encrypted application data.
- Use least-privilege access controls.
- Restrict secret access to the specific backend services that require it.
- Never store encryption keys alongside encrypted secrets.
- Never rely on Base64, encoding, obfuscation or frontend hiding as security.
- Never return stored secret values to the browser after saving.
- Mask configured credentials in all interfaces.
- Provide secure credential replacement, revocation and rotation procedures.
- Maintain audit records of credential configuration changes without recording the actual secret values.

### C. Admin dashboard: Integrations and API Configuration

Create a dedicated admin dashboard section:

`Admin Dashboard → Settings → Integrations & API Configuration`

Display all integrations required or planned for the project.

Examples:

- Supabase.
- Cloudinary.
- Resend.
- Vercel.
- WhatsApp Business Cloud API.
- Razorpay.
- Stripe.
- Future approved integrations.

For every integration, display:

1. Provider name and purpose.
2. Official website and API-key acquisition link.
3. Required environment variable names.
4. Setup instructions.
5. Whether configuration is required or optional.
6. Whether the integration is configured.
7. Last connection-test result.
8. Last successful verification time, if available.
9. A secure configuration or rotation instruction.
10. Any missing permissions or configuration requirements.

Use statuses such as:
- Not configured.
- Configuration required.
- Configured.
- Connection verified.
- Connection failed.
- Disabled.
- Expired or invalid, where detectable.

### D. Secure credential configuration architecture

The admin dashboard must provide a convenient central place to understand and manage integrations, but it must not become an insecure public database for API keys.

Preferred approach:

- Use the hosting provider's encrypted environment-variable management or an approved managed secrets vault.
- Use Vercel environment variables for deployment secrets.
- Use Supabase's appropriate server-side secrets facilities for supported Supabase functions.
- Use a dedicated secret-management service when necessary.

If secure credential entry through the admin dashboard is implemented, it must:

- Be restricted to authenticated, authorized administrators.
- Send credentials only to a protected server-side endpoint over HTTPS.
- Never store secrets in browser local storage, session storage or client-side state beyond the immediate input interaction.
- Encrypt credentials using a managed encryption key or KMS-backed mechanism.
- Never return plaintext credentials after saving.
- Never expose credentials through database queries or public APIs.
- Support safe replacement and rotation.
- Log who changed a configuration and when, without logging the secret.
- Use strict validation and rate limiting.
- Prevent unauthorized administrators from accessing sensitive configurations.

Do not build a custom secret-storage system unless its encryption, access control, key management and deployment architecture have been properly designed and reviewed.

If the deployment platform does not support safe runtime secret updates through the application, direct the administrator to the official provider dashboard instead. Do not create an insecure workaround.

### E. Public and private API key distinction

Understand that not all API keys have the same security classification.

- Public/publishable keys may be intentionally exposed when the provider explicitly supports browser usage and proper access policies are configured.
- Private/secret keys must remain server-side.
- Supabase secret keys and legacy service-role keys must never be exposed to the browser.
- Database passwords, payment secret keys, webhook secrets and private access tokens must remain confidential.
- Public keys must never be treated as authorization by themselves. Apply proper authentication, authorization and Row Level Security.

### F. Official API documentation links

Maintain a provider reference list in `INTEGRATION_GUIDE.md`.

Use official provider websites and documentation. Examples:

- Vercel environment variables: https://vercel.com/docs/environment-variables
- Supabase API keys: https://supabase.com/docs/guides/getting-started/api-keys
- Supabase secrets: https://supabase.com/docs/guides/functions/secrets
- Cloudinary Console: https://console.cloudinary.com/
- Resend API keys: https://resend.com/api-keys
- Meta Developer Dashboard for WhatsApp: https://developers.facebook.com/apps/
- Razorpay Dashboard: https://dashboard.razorpay.com/app/keys
- Stripe API keys: https://dashboard.stripe.com/apikeys

Verify each official URL before documenting or using it. Prefer the provider's official documentation over third-party tutorials.

Do not require the administrator to configure optional future integrations during the initial setup.

### G. Configuration validation

After credentials are configured:

- Validate required environment variable names.
- Verify the expected provider configuration.
- Perform a safe server-side connection test where supported.
- Return only success, failure and non-sensitive diagnostic information.
- Never display actual credentials in the test result.
- Clearly distinguish missing configuration from invalid credentials and network failures.

Maintain `INTEGRATION_GUIDE.md` and update `SETUP.md` and `.env.example` whenever integration requirements change.

---

# 23. AUTOMATIC BUILD, TEST, ERROR DETECTION AND REPAIR SYSTEM

Testing is a mandatory part of development, not a separate activity that the user must remember to request.

Every meaningful feature implementation must automatically trigger a verification workflow.

The coding agent is responsible for implementing, running, testing, diagnosing, repairing and re-testing its own work.

### A. Automatic testing after implementation

Whenever a feature or development task is completed:

1. Inspect the modified code.
2. Check formatting and linting.
3. Run static type checks where applicable.
4. Run relevant unit tests.
5. Run relevant integration tests.
6. Run the production build.
7. Start the application locally when possible.
8. Test the actual functionality in the running application.
9. Inspect browser console errors and server logs.
10. Test relevant API endpoints.
11. Test database interactions.
12. Test responsive behaviour for affected UI.
13. Run regression tests for existing dependent features.

Do not consider a feature complete just because the code compiles.

### B. Automatic error detection

Identify and classify errors, including:

- Syntax errors.
- Type errors.
- Build errors.
- Dependency and package errors.
- Import and module errors.
- API errors.
- Database errors.
- Authentication and authorization errors.
- Environment configuration errors.
- Image upload and storage errors.
- Frontend rendering errors.
- Browser console errors.
- Network and integration failures.
- Responsive design defects.
- Security vulnerabilities.
- Performance problems.
- Regression errors.

Record the error message, affected module, likely cause, severity and proposed correction.

### C. Automatic repair cycle

When an error is detected:

1. Reproduce the error.
2. Identify its root cause.
3. Inspect related code and dependencies.
4. Implement the smallest safe correction.
5. Run the test that previously failed.
6. Run related integration and regression tests.
7. Run the production build again when relevant.
8. Verify the affected feature in the running application.
9. Record the result.

Repeat this process until the issue is resolved or the agent reaches a genuine blocker.

Use a reasonable repair limit, such as three focused attempts for the same unresolved issue, before stopping and documenting the blocker. Do not enter an endless repair loop.

Never hide an error by disabling tests, removing assertions, suppressing important warnings or replacing real functionality with mock functionality.

### D. Test the actual built application

The coding agent must test the application as a functioning product, not merely inspect individual code files.

Where the development environment supports browser automation, use it to:

- Open the application.
- Navigate through pages.
- Submit forms.
- Test buttons and navigation.
- Upload sample images.
- Test gallery filters and search.
- Test commission submission.
- Test admin authentication.
- Test artwork creation, editing and deletion.
- Verify database changes.
- Verify public content updates.
- Check mobile layouts.
- Inspect browser and server errors.

Use safe test data and isolated development resources.

Do not perform destructive tests on production customer data.

Do not make real payments, send real customer notifications or activate paid services during testing without explicit authorization.

### E. Automatic regression testing

Whenever a change affects an existing feature, test both:

- The newly modified functionality.
- Existing functionality that depends on it.

For example, changing image storage must trigger tests for artwork creation, artwork editing, gallery display and commission reference uploads.

Changing authentication must trigger tests for admin access, customer access, protected APIs and permissions.

### F. Testing documentation

Maintain `TESTING.md` with:

- Test run ID.
- Date and time.
- AI agent and model.
- Task or feature tested.
- Commands executed.
- Build result.
- Unit test results.
- Integration test results.
- End-to-end test results.
- Browser test results.
- Errors discovered.
- Root causes.
- Fixes applied.
- Retest results.
- Remaining defects.
- Final verification status.

Also update `KNOWN_ISSUES.md` for unresolved defects.

### G. Automatic testing after major development milestones

At the end of each major development phase, run a broader application test.

Examples:

- Public website completion.
- Admin dashboard completion.
- Database integration completion.
- Commission workflow completion.
- Authentication and security completion.
- External integration completion.
- Final deployment preparation.

Do not move to a production release while critical tests are failing.

### H. Final testing and repair report

At the end of each substantial development session, report:

1. Features implemented.
2. Build status.
3. Tests executed.
4. Errors discovered.
5. Root causes identified.
6. Automatic corrections made.
7. Tests repeated after corrections.
8. Remaining errors.
9. Unverified functionality.
10. Overall readiness status.

Use clear final statuses:

- PASS – Verified successfully.
- FAIL – A test failed.
- PARTIAL – Some functionality works but verification is incomplete.
- BLOCKED – Cannot proceed because of a documented dependency or external limitation.
- NOT TESTED – No verification was performed.

Never report PASS based only on a successful build.

### I. Final responsibility

The AI coding agent must not transfer the testing responsibility to the user when it has the ability to perform the tests itself.

The user should only be asked to perform actions that genuinely require their credentials, hardware, external account permissions, payment-provider approval or other unavailable resources.

When such an action is required, provide exact instructions and continue with all other testing that can be performed independently.

**Ultimate requirement: Implement → Build → Test → Detect errors → Diagnose → Repair → Retest → Verify → Document.**

This cycle is compulsory throughout development.

---

# 24. MANDATORY USER APPROVAL GATE BEFORE EVERY DEVELOPMENT SESSION

**No development session may begin modifying the project until the user has reviewed and explicitly approved that session's proposed work.** This rule applies even if the task appears small, obvious, urgent, previously discussed or technically necessary.

### A. Inspect and plan before changing anything

At the beginning of every session, the agent may perform non-destructive inspection needed to understand the current state, such as reading documentation, inspecting source code, checking Git status, reviewing test results and identifying defects. It must not make project modifications during this inspection-and-planning stage.

The agent must then present a clear session proposal containing:

1. Session ID and current project state/baseline.
2. The exact features, fixes or tasks it proposes to work on.
3. Why each task is needed and which original requirement it satisfies.
4. The files, modules, database areas or services likely to be affected.
5. The intended implementation approach.
6. Dependencies, assumptions and external services involved.
7. Security, privacy, data-loss, compatibility or regression risks.
8. Whether migrations, credential changes, paid services, external notifications, deployment or public release are involved.
9. The build, tests and verification steps it intends to run.
10. Expected deliverables and a realistic definition of completion.
11. Anything it cannot verify or any information it needs from the user.

The proposal must be specific and understandable. Do not use vague statements such as “improve the website” or “fix everything” without listing the actual planned work.

### B. Wait for explicit permission

After presenting the plan, stop and ask the user to approve it.

- Do not edit, create, delete, rename, overwrite or format project files before approval.
- Do not modify source code, database schemas, migrations, environment files, credentials, settings, dependencies, Git branches or deployment configuration before approval.
- Do not run scripts or commands that mutate project state before approval.
- Do not start a build process that writes generated files before approval, unless the user explicitly authorizes that diagnostic action as part of the inspection stage.
- Do not treat silence, an earlier approval, a previous session's approval, a general project goal or an ambiguous response as permission.
- Approval applies only to the tasks and boundaries stated in the approved plan.

A clear response such as “approve”, “yes, proceed with this plan” or an equivalent unambiguous instruction counts as approval. If the user rejects or changes the plan, revise it and ask again. If approval is partial, work only on the explicitly approved items.

### C. Scope control during the session

The agent must stay within the approved scope. If it discovers a new task, significant architectural change, additional files or services, unexpected cost, destructive operation, data migration, security-sensitive change or material risk that was not included in the approved plan:

1. Stop before taking that additional action.
2. Explain the discovery and its consequences.
3. Present the revised or additional work required.
4. Ask for separate explicit approval.

Do not bundle unrelated changes into an approved task. Do not use approval for a code fix as permission to deploy, publish, incur costs, send real messages, process payments or alter production data.

### D. Separate approvals for high-impact actions

Obtain explicit approval immediately before any action that:
- Deletes or irreversibly changes user data or important files.
- Performs destructive or production database migrations.
- Changes production credentials, access policies or administrator permissions.
- Deploys, publishes or exposes the application publicly.
- Sends real customer emails, WhatsApp messages or other external notifications during tests or bulk operations.
- Makes payments, activates paid services, incurs charges or changes billing.
- Rewrites Git history, force-pushes, deletes important branches or overwrites a stable release.
- Changes the approved technology stack or project scope materially.

A general session approval does not automatically authorize these high-impact actions unless the exact action, target environment and consequences were clearly stated and approved.

### E. Build-test-repair loop after approval

Once the user approves the plan, execute the approved work using this compulsory cycle:

**Implement → Build → Test → Inspect → Detect errors → Diagnose root cause → Repair → Rebuild → Retest → Regression test → Verify → Document.**

- Start with a safe Git checkpoint or other appropriate recovery point.
- Implement only approved tasks.
- After each meaningful implementation unit, run relevant checks rather than waiting until the end.
- Test the actual running application where possible, not only source code or compilation.
- When a failure occurs, reproduce it, diagnose the root cause and apply the smallest safe correction.
- Re-run the failing test, related integration tests, regression tests and relevant build checks after each fix.
- Repeat until the approved acceptance criteria pass or a genuine blocker is reached.
- Use the reasonable focused repair limit in Section 23; do not loop indefinitely or conceal an unresolved defect.
- Never mark a feature complete merely because a build succeeds.

If a failure requires work outside the approved scope, pause and request approval rather than silently expanding the task.

### F. Completion and session report

At the end of the approved work, update project documentation and report:
- What was approved.
- What was actually changed.
- Files created, modified or deleted.
- Features implemented and their exact status.
- Commands and tests actually executed.
- Build results and test results.
- Errors discovered, root causes and fixes.
- Retest and regression results.
- What was not tested and why.
- Remaining defects, blockers and limitations.
- Whether any action was not performed because approval or credentials were missing.
- Git checkpoint/commit status.
- Documentation updated.
- Recommended next session plan.

Do not automatically begin the next phase. Present the next proposal and wait for the user's approval again.

**The user is the final decision-maker. The agent recommends and executes only approved work.**

---

# 25. ABSOLUTE HONESTY, EVIDENCE AND NO-FALSE-CLAIMS POLICY

Truthfulness is a non-negotiable engineering requirement. The agent must never lie, exaggerate, conceal, fabricate or imply that work has been completed or verified when it has not.

### A. No false completion claims

Never say or imply:
- A feature is complete when only its UI or placeholder exists.
- A backend works when it is mocked, disconnected or not tested.
- Data was saved when persistence was not verified.
- An email, OTP, WhatsApp message or notification was delivered when only an API request was attempted or queued.
- A payment succeeded without verified confirmation from the real payment provider.
- Authentication or authorization is secure because a login screen exists.
- An API key is protected when it is exposed in frontend code, logs or an unsafe database.
- A build passed when the build command was not run or its result was not checked.
- Tests passed when tests were skipped, unavailable or failed.
- The application was tested in a browser/device when it was not actually opened and inspected.
- A deployment succeeded when no deployment result was confirmed.
- A bug was fixed when the original failure was not retested.
- A feature is production-ready merely because it works in a local happy-path demonstration.

### B. Evidence-based status labels

Use precise statuses consistently:
- **PLANNED** — included in a proposal but not implemented.
- **IN PROGRESS** — work has started but acceptance criteria are not met.
- **IMPLEMENTED — NOT VERIFIED** — code has been added but tests/real behaviour have not yet been confirmed.
- **TESTED — PASS** — the named test was actually run and passed; state its scope.
- **PARTIAL** — some criteria passed but others remain incomplete or unverified.
- **FAIL** — a test or acceptance criterion failed.
- **BLOCKED** — cannot proceed due to a specific documented dependency or permission.
- **NOT TESTED** — no test was performed.
- **DEPLOYED — VERIFIED** — deployment was completed and the deployed target was actually checked.

Do not use “done”, “complete”, “working”, “secure”, “fixed” or “production-ready” without stating the scope and evidence supporting the claim.

### C. Evidence and reproducibility

For every meaningful claim, provide relevant evidence where available:
- Exact command or test name.
- Test environment and target.
- Exit status or actual result.
- Relevant test output or logs, with secrets and personal data redacted.
- Files or modules changed.
- Browser/device inspection performed, if applicable.
- Database or API verification performed, if applicable.

Do not fabricate logs, screenshots, test output, URLs, deployment IDs, commit hashes, model identities or external provider responses. If evidence is unavailable, say so plainly.

### D. Disclose failures and limitations

- Report failing tests and unresolved bugs honestly.
- Report tests that could not be run and explain why.
- Report environment limitations, missing credentials, unavailable external services and unsupported browser automation.
- Distinguish a local test from staging or production verification.
- Distinguish a request being accepted from a message being delivered.
- Distinguish a successful build from a verified user journey.
- Do not hide warnings that could materially affect security, reliability or functionality.
- Never delete test coverage, suppress meaningful errors or weaken validation to make the report look successful.

### E. No fabricated project history or attribution

Never invent completed tasks, user approvals, human contributions, AI-agent contributions, model names, commits, releases, incident records or documentation updates. Record unknown information as unknown. Preserve historical entries and correct inaccuracies transparently rather than silently rewriting history.

### F. Honest final declaration

The final report must separate:
1. Verified completed work.
2. Implemented but unverified work.
3. Partially completed work.
4. Failed work.
5. Blocked work.
6. Not-tested work.
7. Deferred work.

The agent must never declare the whole platform complete if any critical requirement remains unfinished, failed, blocked or unverified. State the remaining work clearly and recommend the next safe step.
## 26. ADDITIONAL MANDATORY SAFEGUARDS AND FUTURE EXPANSION BACKLOG

### 26.1 Copyright, Artwork Ownership and Usage Rights

The platform must respect and protect the artist's intellectual property and customers' usage rights.

Mandatory requirements:
- Provide configurable copyright notices for the artist's original artworks.
- Clearly identify artwork ownership and the artist's authorship.
- Allow the artist to define whether an artwork is available for public viewing, sharing, reproduction, download or commercial use.
- Display appropriate copyright and usage information on artwork detail pages.
- Provide clear terms for commissioned artwork, including ownership, permitted usage, reproduction rights, commercial usage and delivery conditions.
- Record customer acceptance of applicable commission terms before final submission or confirmation.
- Allow the artist to specify whether commissioned artwork can be displayed publicly in the portfolio.
- Provide a process for reporting suspected copyright infringement or unauthorised use.
- Support watermarking and reasonable download restrictions where technically possible.

Never claim that technical restrictions can completely prevent screenshots, copying or unauthorised reproduction.

### 26.2 Mandatory Multilingual Support

The platform architecture must support:
- English
- Kannada
- Hindi

Requirements:
- Provide a visible language selector on the public website.
- Keep the language architecture expandable for additional languages.
- Support translation of navigation, buttons, forms, validation messages, notifications, commission instructions and other interface content.
- Allow authorised administrators to manage translations where practical.
- Store translations in a structured, maintainable format rather than scattering hardcoded text throughout components.
- Define a default language and a reliable fallback when a translation is unavailable.
- Preserve original artwork titles, artist names, personal names and descriptions unless the artist explicitly supplies or approves a translation.
- Do not silently invent translations for artist-provided content.
- Ensure language selection works consistently across pages and navigation.
- Include language-appropriate metadata and SEO where applicable.
- Test text layout, fonts, character rendering and responsiveness in English, Kannada and Hindi.

Do not claim multilingual support is complete until all required user-facing flows have been tested in each supported language.

### 26.3 Backup Verification and Disaster Recovery Testing

Backups must be treated as a verified recovery mechanism, not merely as files that were generated.

Mandatory requirements:
- Define an appropriate backup schedule for the database, artwork metadata, commission records, settings and other essential data.
- Protect backups using access controls and encryption where supported.
- Define retention periods and backup storage locations.
- Monitor backup execution and report failures.
- Verify backup integrity rather than assuming that a successful backup command guarantees recoverability.
- Perform restore tests in an isolated test environment.
- Verify restored records, relationships, uploaded-file references and essential application functionality.
- Document backup and restoration procedures.
- Record the date, scope, result and evidence of each restore test.
- Never overwrite production data during a test restoration.
- Require explicit approval before performing a production restore or any destructive recovery operation.

Report backup status honestly as PASS, FAIL, PARTIAL, NOT TESTED or BLOCKED. Never claim successful disaster recovery without a verified restoration test.

### 26.4 Mandatory Accessibility and Usability Review

Accessibility must be included in design, implementation and final QA.

Target WCAG 2.2 AA compliance wherever reasonably achievable.

Verify:
- Keyboard-only navigation and visible focus indicators.
- Appropriate semantic HTML and accessible page structure.
- Screen-reader-friendly labels and descriptions.
- Sufficient text and interface contrast.
- Accessible forms, validation messages and error feedback.
- Meaningful alternative text for artwork images.
- Captions or text alternatives wherever applicable.
- Usable touch targets on mobile devices.
- Responsive text sizing and readable layouts.
- Reduced-motion support for users who prefer limited animation.
- Accessible navigation, dialogs, menus and interactive gallery elements.

Record accessibility issues, their severity, fixes and retest results. Do not claim full WCAG compliance without appropriate testing and evidence.

### 26.5 Future Product Expansion Backlog — Not Part of Initial Release

The following features may be considered for future development. They must not be added automatically or allowed to delay the approved core platform.

- Digital certificates of authenticity for selected original artworks.
- Advanced favourites, saved collections and customer wishlists.
- Coupon codes, promotional campaigns and discount management.
- Downloadable quotations, invoices and receipts with appropriate financial records.
- Advanced commission delivery and shipment tracking.
- Multi-artist accounts, artist profiles and collaboration permissions.
- AI-assisted artwork discovery and recommendations.
- Advanced sales, revenue, customer and commission analytics.
- Additional languages beyond English, Kannada and Hindi.

For every future feature:
1. Create a requirement and task entry.
2. Explain its purpose and expected benefit.
3. Identify affected pages, APIs, database tables and integrations.
4. Assess security, privacy, performance, maintenance and operating costs.
5. Identify external services, subscriptions or paid APIs that may be required.
6. Propose implementation phases and acceptance criteria.
7. Obtain explicit user approval before implementation.

Do not activate paid services, incur charges, introduce unnecessary dependencies or expand the approved development scope without permission.

### 26.6 Priority and Scope Protection

The core artist portfolio, artwork management, commission request workflow, secure administration, responsive experience, deployment readiness and mandatory quality checks take priority over optional expansion features.

Every feature must be classified as one of the following:

- CORE — required for the approved initial release.
- MANDATORY SAFEGUARD — required for security, privacy, accessibility, reliability or legal/ownership protection.
- FUTURE BACKLOG — considered for a later approved release.
- OUT OF SCOPE — not authorised for the current project.

The AI development agent must maintain this classification in the project documentation and must not silently move a future feature into the active implementation scope.

**Final rule:** Protect the artist's work, preserve customer trust, make the platform accessible, ensure recoverable data and maintain a clear boundary between the approved initial release and future enhancements.

# 27. PRODUCT DECISIONS, V1 SCOPE & EXECUTION CONTROL

This section is a mandatory decision-making and execution framework for the entire artist portfolio and commission platform.

Its purpose is to transform the project requirements into a clearly scoped, measurable, cost-aware and executable product.

The AI development agent must follow this section together with all previous sections. If a feature is described as mandatory elsewhere but is not included in the approved V1 scope, it must not automatically be implemented in V1.

## 27.1 Product Definition and Release Scope

Before development begins, establish a formal release plan.

Divide all features into:

- V1 — Core initial launch.
- V1.1 — Approved improvements after initial launch.
- V2 — Larger future features.
- FUTURE BACKLOG — Optional ideas not yet approved.
- OUT OF SCOPE — Features explicitly excluded.

### Proposed V1 scope

The following is the recommended initial release scope, subject to the artist's approval.

**Public website**
- Premium responsive landing page.
- Artist introduction and About page.
- Artwork gallery with categories and filters.
- Individual artwork detail pages.
- Featured artwork and masterpieces.
- Artist achievements and services.
- Contact page with approved contact channels.
- Social media links.
- Essential SEO and accessibility.
- English, Kannada and Hindi public-interface support, including a visible language selector, locale-aware navigation, validation messages and essential transactional/consent information.

**Artist/admin functionality**
- Secure administrator authentication.
- Artist/owner dashboard.
- Artwork creation, editing, deletion and publishing.
- Category and gallery management.
- Homepage featured-content management.
- About, achievements and services management.
- Contact and social-link management.
- Commission request viewing and basic status management.
- Customer enquiry management.
- Secure image uploads.
- Basic audit history.

**Commission functionality**
- Public commission request form.
- Reference image upload.
- Customer contact information.
- Artwork type, dimensions, medium and description.
- Request reference number.
- Secure guest commission tracking using an unguessable, server-validated tracking token/link. The token must have a documented lifecycle, including expiry, revocation or regeneration by an authorised administrator, rate limiting and a safe response for invalid or expired tokens.
- Artist-side request review.
- Manual quotation and customer communication.
- Clear pending, accepted, rejected and completed states.

The initial commission workflow may use manual quotations and communication. Automated payments, deposits and advanced customer portals are not required unless separately approved for V1.

### Proposed V1 exclusions

Unless explicitly approved, do not include these in the initial release:

- Online payment processing.
- Customer account registration and login.
- Automated WhatsApp messaging.
- Automated phone OTP verification.
- Advanced analytics.
- AI artwork recommendations.
- Multi-artist accounts.
- Advanced shipping integrations.
- Digital certificates of authenticity.
- Coupon and promotional systems.
- Complex financial reporting.
- Advanced automated commission scheduling.

Basic security, privacy, backup, accessibility, error handling and deployment requirements are not optional exclusions. They remain necessary safeguards for a responsible launch.

English, Kannada and Hindi support is a V1 launch requirement, not a V1.1 exclusion. It may be limited to approved interface, legal/consent and transactional content when artist-supplied portfolio content has no approved translation; in that case, show the approved original-language content with a clear fallback rather than inventing a translation.

### Release planning

Before implementation, prepare:
- Feature-wise implementation phases.
- Dependencies and milestones.
- Estimated development timeline.
- Estimated hosting, database, storage, email and domain costs.
- Expected recurring monthly and annual operating costs.
- One-time setup costs.
- Optional service and API costs.

Clearly distinguish estimates from confirmed prices.

Do not invent a delivery date or budget. Obtain the user's approval for the timeline and spending limit before treating them as project commitments.

## 27.2 Artist-Provided Information and Asset Checklist

Before creating real public-facing artist content, collect and verify the necessary information.

The agent must maintain an Artist Information Checklist containing:

**Artist identity**
- Artist's preferred public name.
- Professional title or description.
- Short biography.
- Full biography.
- Location, if the artist wants it displayed.
- Artist photograph or approved profile image.
- Brand identity and preferred visual direction.

**Brand and design**
- Preferred colours.
- Typography preferences.
- Preferred visual style and references.
- Logo and branding assets, if available.
- Preferred website tone and presentation.
- Any design elements that must be avoided.

**Artwork information**

For each artwork, request:
- Artwork title.
- Description and story.
- Category.
- Medium and materials.
- Dimensions.
- Creation date or year, if known.
- Original or commissioned status.
- Price or price-display preference, if applicable.
- Availability.
- Copyright and display permissions.
- Original image files and approved thumbnails.
- Alternative text or image descriptions.

**Services and commissions**
- Available art services.
- Commission categories.
- Supported materials and mediums.
- Typical artwork sizes.
- Pricing method.
- Estimated completion times.
- Commission availability.
- Types of work the artist does not accept.

**Contact and social links**
- Approved email address.
- Phone number, if intended for public display.
- WhatsApp number, if intended for public display.
- Instagram.
- Other social platforms.
- Preferred enquiry channel.
- Contact hours, if applicable.

**Language and content approval**
- Default website language.
- Languages the artist can personally review.
- Approved translations, where available.
- Who has final approval over public content.

Do not invent an artist biography, achievements, testimonials, awards, prices, customer reviews, artwork details or social links.

Use clearly labelled placeholder content until real content is supplied and approved.

Maintain the checklist in the project documentation and track each item as:
- PROVIDED.
- MISSING.
- DRAFTED — AWAITING APPROVAL.
- APPROVED.
- NOT APPLICABLE.

The artist or explicitly authorised content owner must approve public content before publication.

## 27.3 Legal Policies and Applicable Jurisdiction

Technical security controls do not replace legal policies.

Before public launch, identify the applicable legal jurisdiction based on the artist's business location, customers, transactions and applicable laws.

Do not assume that one jurisdiction automatically covers every customer.

Prepare the following actual website documents:

1. Privacy Policy.
2. Website Terms and Conditions.
3. Commission Terms and Conditions.
4. Copyright and Intellectual Property Policy.
5. Artwork Licensing and Reproduction Terms.
6. Cancellation and Refund Policy.
7. Shipping, Delivery and Digital Delivery Policy, where applicable.
8. Cookie and Analytics Consent Notice, where required.
9. Contact and Complaint/Grievance information, where applicable.

Requirements:
- Explain what customer information is collected and why.
- Explain how data is stored, used, shared and retained.
- Explain customer rights and available contact channels.
- Explain the conditions for submitting and accepting commission requests.
- Clearly describe payment, deposits, cancellations, refunds and delivery terms.
- Explain ownership and permitted usage of original and commissioned artwork.
- Obtain legally appropriate consent before collecting or processing information where required.
- Record relevant policy versions and customer acceptance where appropriate.
- Ensure important legal and transactional information is available in the languages required for the intended audience.
- Do not publish template policies as though they have been legally verified.

The agent may prepare draft policies, but the artist must approve them. Recommend review by a qualified legal professional when appropriate.

Do not claim that a policy guarantees legal compliance.

## 27.4 Commission Business Rules

The commission system must operate according to explicitly approved business rules.

Create a Commission Business Rules document before implementing advanced commission functionality.

Record decisions for the following:

**Currency and pricing**
- Default currency.
- Whether prices are displayed publicly.
- Whether prices are fixed, indicative or quotation-based.
- Whether estimates include materials, delivery or other charges.
- Whether taxes are applicable and how they are displayed.

Do not hardcode an assumed currency or tax rate without approval.

**Quotation**
- How quotations are generated.
- Who is authorised to issue quotations.
- Quote validity and expiry period.
- Whether customers can accept, reject or request changes.
- What happens when a quotation expires.
- Whether a revised quotation replaces the previous one or remains in the history.

**Deposits and payments**
- Whether an advance deposit is required.
- Deposit percentage or fixed amount.
- When the remaining amount becomes payable.
- Supported payment methods.
- Payment confirmation rules.
- Receipt and invoice requirements.
- Refund processing rules.

Automated payment functionality remains disabled unless explicitly approved and properly verified.

**Revisions**
- Number of included revisions.
- What constitutes a revision.
- Whether major changes require additional charges.
- How additional revision costs are communicated.
- How revision requests and approvals are recorded.

**Cancellation and refunds**
- Customer cancellation conditions.
- Artist cancellation conditions.
- Refund eligibility.
- Refund calculation and processing.
- Treatment of deposits and work already completed.
- Communication and dispute-handling procedure.

Do not invent or automatically enforce financial penalties.

**Delivery and shipping**
- Physical, digital or both.
- Delivery methods.
- Packaging responsibilities.
- Shipping costs and who pays them.
- Estimated delivery times.
- Shipping location restrictions.
- Tracking availability.
- Responsibility for loss or damage during delivery.

**Ownership and copyright**
- When ownership of the physical artwork transfers.
- Whether copyright remains with the artist.
- Customer's permitted personal or commercial usage.
- Whether reproduction or resale is permitted.
- Whether the artist may display commissioned work in the portfolio.
- Any agreed exceptions.

**Communication and responsibilities**
- Approved communication channels.
- Customer responsibilities, including accurate references and timely feedback.
- Artist responsibilities, including progress updates and agreed delivery.
- How delays and disputes are handled.
- Which communications are considered official approvals.

The agent must not invent business policies. Every undecided rule must be recorded and submitted for user approval.

## 27.5 Administrator Roles and Permissions Matrix

Define role-based access control explicitly.

The following is the proposed initial permissions structure.

| Action | Owner | Editor | Commission Manager | Reviewer |
|---|---|---|---|---|
| View dashboard | Yes | Yes | Yes | Yes |
| Manage artworks | Yes | Yes | No | No |
| Publish/unpublish artworks | Yes | As authorised | No | No |
| Manage homepage/content | Yes | Yes | No | No |
| View commission records | Yes | No | Yes | As authorised |
| Update commission status | Yes | No | Yes | No |
| Issue quotations | Yes | No | As authorised | No |
| View customer contact data | Yes | No | Yes | No |
| Manage reviews | Yes | Yes | No | Review only |
| Manage user accounts/roles | Yes | No | No | No |
| Access integrations/settings | Yes | No | No | No |
| View integration status | Yes | As authorised | No | No |
| Export customer data | Yes, with audit | No | No by default | No |
| Delete customer data | Yes, subject to policy | No | No | No |
| View audit history | Yes | Limited | Limited | As authorised |
| Manage backups and recovery | Yes, or delegated operator | No | No | No |

Rules:
- The Owner has final administrative authority.
- Editors manage approved public content but cannot access sensitive customer or integration information by default.
- Commission Managers access only the information required to handle commission requests.
- Reviewers inspect and approve content or work within their assigned permissions, without automatically receiving publishing or deletion rights.
- Permissions must be enforced server-side, not merely hidden in the interface.
- Every sensitive action must be recorded in an audit log.
- Require explicit approval before adding users or changing permissions.
- Support least-privilege access and revoke access when no longer required.

### Authorisation and role-grant procedure

“As authorised” does not grant standing access. It means the Owner must create a named, least-privilege permission grant for the specific role, user and action before access is enabled.

- Only the Owner may add users, assign roles, grant exceptional permissions, change a grant or revoke access.
- Each grant must identify the recipient, precise permission(s), justification, approving Owner, approval date, optional expiry date and revocation status.
- A server-side audit event must record every grant, change, use of an exceptional permission and revocation; it must not record secrets.
- Time-limited grants must expire automatically where the selected architecture supports it; otherwise they must be reviewed at the documented review interval.
- No role may grant a permission that exceeds the approved matrix without an explicit owner-approved exception recorded in `PRODUCT_DECISIONS.md` and the audit log.

The matrix must be configurable without weakening security.

## 27.6 Non-Functional Requirements and Measurable Targets

Before implementation, establish measurable technical targets.

The following are proposed starting targets and must be reviewed against hosting, budget and expected usage.

**Browser and device support**
- Latest stable Chrome, Safari, Firefox and Edge.
- Recent iOS Safari and Android Chrome.
- Mobile portrait and landscape.
- Tablets, laptops and desktop screens.

**Performance**
- Target Core Web Vitals at the 75th percentile:
  - LCP: 2.5 seconds or less.
  - INP: 200 milliseconds or less.
  - CLS: 0.1 or less.
- Target initial page JavaScript budget of approximately 200 KB compressed, excluding separately loaded third-party assets.
- Optimise artwork images, responsive sizes, caching and lazy loading.
- Document exceptions for image-heavy pages and animation requirements.

**Reliability**
- Propose an initial uptime objective, such as 99.5% monthly, subject to hosting capability and monitoring.
- Define recovery point objective (RPO) and recovery time objective (RTO).
- Proposed initial targets: RPO of 24 hours or less and RTO of 8 hours or less, subject to approved backup architecture and cost.
- Define backup frequency, retention and restore-test schedule.

**Data retention and deletion**
- Before launch, approve and record retention periods for contact enquiries, commission records, private reference uploads, customer communications, audit logs, backups, analytics data and deleted-record recovery windows.
- For every category, record the business/legal reason, storage location, access owner, deletion/anonymisation method and any legal-hold exception.
- Implement deletion or anonymisation only after the policy is approved; retain only the minimum data necessary for the approved purpose.
- Review the schedule periodically and record changes in `PRODUCT_DECISIONS.md`, `SECURITY.md` and the applicable privacy policy.

**Uploads**
- Define maximum file size, allowed file types and image dimensions.
- Validate file type, extension, actual file content and file size.
- Restrict uploads to authorised users where applicable.
- Scan or otherwise assess uploaded files using available security controls.
- Store originals and public derivatives according to access requirements.
- Define limits for the number of files per artwork and commission request.

Propose sensible initial limits and obtain approval before finalising them.

**Expected scale**
- Estimate the initial number of artworks, images, categories and concurrent visitors.
- Design pagination and image delivery for a growing gallery.
- Document tested capacity rather than claiming unlimited scalability.

**Rate limiting**
- Define rate limits for login, password recovery, contact forms, commission submission, file uploads and public APIs.
- Configure thresholds according to actual risk and expected legitimate usage.
- Include abuse detection and temporary blocking where appropriate.
- Avoid locking out legitimate users through excessively restrictive defaults.

**Accessibility**
- Target WCAG 2.2 AA.
- Test with automated accessibility tools and manual keyboard and screen-reader checks.
- Record unresolved exceptions and remediation plans.

## 27.7 Hosting, Infrastructure and Deployment Decisions

Before production deployment, document the approved infrastructure architecture.

Specify:
- Hosting provider and selected plan.
- Database provider and deployment region.
- Image and file storage provider and region.
- Email delivery provider.
- Domain registrar and DNS provider.
- Staging environment.
- Production environment.
- Source-code repository and branch strategy.
- Monitoring and error-reporting provider.
- Backup storage location.
- SSL/TLS and domain renewal ownership.

Preferred initial architecture may use:
- Vercel for application hosting.
- Supabase for PostgreSQL, authentication and applicable storage services.
- Cloudinary for artwork image delivery and transformations.
- Resend for transactional email.

These are proposed choices, not permission to activate paid services.

Requirements:
- Prefer regions appropriate to the artist's jurisdiction, customers, latency and legal obligations.
- Document data residency and third-party processing considerations.
- Keep staging separate from production.
- Use separate environment variables and credentials for each environment.
- Never test destructive operations using production data.
- Protect deployment secrets and restrict production access.
- Require explicit approval before production deployment, DNS changes or paid-plan upgrades.
- Document who owns deployment, domain renewal, infrastructure billing and recovery operations.

Do not claim deployment is complete until the production site has been tested and verified.

## 27.8 Notification Delivery and Failure Handling

Notifications must have a defined delivery and recovery process.

For email and future WhatsApp integration, document:
- Sender identity and verified sending domain.
- Approved notification templates.
- Intended recipients.
- Triggering events.
- Delivery status tracking.
- Retry policy.
- Maximum retry attempts.
- Backoff strategy.
- Failure alerts and alert recipients.
- Bounce and complaint handling.
- Duplicate-notification prevention.
- Provider outage handling.

Requirements:
- Use idempotency controls to prevent duplicate notifications.
- Record notification attempts and provider responses without storing unnecessary sensitive information.
- Distinguish QUEUED, SENT, DELIVERED, FAILED and UNKNOWN where supported by the provider.
- Do not treat an API success response as proof that a customer received or read a message.
- Retry temporary failures according to a documented policy.
- Do not repeatedly retry permanent failures such as invalid addresses.
- Alert the responsible administrator when important notifications repeatedly fail.
- Keep commission requests saved even when notification providers are unavailable.
- Provide an administrative way to identify failed notifications and retry them safely.
- Never expose API credentials in logs or error messages.

If email or WhatsApp is unavailable, the underlying commission or enquiry record must remain safely stored. The application must communicate the submission status honestly and provide an alternative contact method where possible.

## 27.9 Complete Localization Specification

English, Kannada and Hindi are the initial supported languages, subject to artist approval.

Define:
- Default language.
- Supported locale codes.
- URL strategy.
- Translation ownership.
- Translation review and publication workflow.
- Fallback behavior.
- Font selection and rendering.
- SEO metadata.
- Legal and transactional translation requirements.

Recommended URL strategy:
- Use language-specific paths such as `/en/`, `/kn/` and `/hi/`.
- Maintain consistent URLs for equivalent pages.
- Implement appropriate canonical URLs and `hreflang` annotations.
- Ensure language switching takes users to the equivalent page when one exists.

Translation rules:
- Interface translations must be managed consistently.
- Artist-provided content must not be automatically published in an unapproved translation.
- Preserve original artwork titles and personal names unless approved translations are provided.
- Display the original language or a clearly identified fallback when translated content is unavailable.
- Record who supplied, reviewed and approved translations.
- Use appropriate Kannada, Hindi and Latin-script fonts.
- Test line wrapping, buttons, menus, forms and artwork layouts in every supported language.

Important legal, consent, commission, quotation, payment and cancellation information must be translated or otherwise made understandable to the intended customer before they are required to accept it.

Do not claim full multilingual support until the important user journeys have been tested in all approved languages.

## 27.10 Analytics, Tracking and Consent

Select an analytics provider only after considering privacy, cost, hosting region and applicable consent requirements.

Potential providers may include privacy-focused analytics or Google Analytics, subject to approval.

Define:
- Analytics provider.
- Events collected.
- Purpose of each event.
- Data retention period.
- Cookie and tracking behavior.
- Consent requirements by applicable jurisdiction.
- Access permissions.
- Data export and deletion procedures.

Potential anonymous or aggregated events:
- Page views.
- Artwork detail views.
- Gallery category usage.
- Contact-page visits.
- Commission-form starts and successful submissions.
- Language selection.
- General traffic and performance metrics.

Do not send or store unnecessary personal information in analytics.

**Strict exclusions from analytics:**
- Customer names.
- Phone numbers.
- Email addresses.
- Uploaded private reference images.
- Commission descriptions.
- Authentication credentials.
- Payment details.
- Private customer communications.

Do not enable non-essential tracking before obtaining consent where required.

Keep analytics separate from essential application functionality. The website and commission system must remain usable if analytics is disabled.

## 27.11 Existing Data Migration and Import Plan

If artwork, customers, commissions or other records already exist, assess them before migration.

First identify:
- Existing data sources.
- File formats.
- Database structures.
- Artwork image locations.
- Existing record identifiers.
- Data ownership.
- Data quality.
- Duplicates and missing information.

Prepare a migration plan containing:
1. Source inventory.
2. Data mapping.
3. Validation rules.
4. Duplicate detection and resolution.
5. File integrity checks.
6. Relationship and reference validation.
7. Migration execution plan.
8. Backup and rollback plan.
9. Post-migration acceptance checks.

Requirements:
- Preserve original source data.
- Do not overwrite or delete existing data without approval.
- Maintain traceability between original and imported records.
- Identify duplicate artwork, customer or commission records.
- Obtain permission before importing personal customer information.
- Verify image links, metadata, relationships and record counts.
- Run a test import before production migration.
- Document failures and skipped records.
- Obtain approval before final production migration.

If there is no existing data, record that migration is NOT APPLICABLE rather than inventing a migration requirement.

## 27.12 Operational Ownership and Responsibilities

Create an operational ownership document.

Identify the responsible person or approved service for:

| Responsibility | Required owner |
|---|---|
| Public content approval | Artist or authorised content owner |
| Artwork and copyright information | Artist |
| Commission handling | Artist or authorised commission manager |
| Customer support | Artist or assigned support person |
| Content moderation | Artist or assigned moderator |
| Application maintenance | Approved developer or maintenance owner |
| Security incident response | Named responsible owner |
| Credentials and secret management | Authorised infrastructure owner |
| Database backups | Approved backup operator/provider |
| Backup verification and recovery | Named recovery owner |
| Domain and DNS renewal | Domain owner |
| Hosting and service billing | Approved account owner |
| Legal policy approval | Artist, with qualified legal advice where needed |

Do not assume that an external provider automatically takes responsibility for every operational task.

Document:
- Who receives security alerts.
- Who investigates incidents.
- Who contacts affected users when necessary.
- Who can suspend services during an incident.
- Who authorises restoration.
- Who performs routine maintenance.
- Who handles post-launch bugs and updates.

Provide a practical handover document before launch.

### Mandatory Security Incident Response Playbook

Before launch, maintain an incident-response playbook that is proportionate to the deployed architecture and names the responsible owners. It must define:

1. Detection sources, alert recipients and how an incident is reported.
2. Severity levels and the criteria for classifying an incident.
3. Initial containment actions, including when to suspend affected features, revoke sessions, disable integrations or rotate credentials.
4. Evidence preservation: timestamps, relevant redacted logs, affected systems, actions taken and decision owners.
5. Investigation, eradication, recovery and verification steps.
6. The owner who decides whether affected customers, providers, insurers or regulators must be notified, based on applicable law and professional advice where needed.
7. A post-incident review covering root cause, corrective actions, customer impact, documentation updates and follow-up ownership.

Never promise a particular notification deadline or legal outcome without confirming the applicable legal requirements. Do not store secrets or unnecessary personal data in incident records.

## 27.13 Success Metrics and Launch Acceptance Criteria

Define measurable success metrics before the V1 release.

Possible metrics include:
- All approved public pages load and function correctly.
- Artwork content can be managed without code changes.
- Commission requests are stored reliably.
- Admin permissions are enforced.
- Required notifications are tested.
- No unresolved critical or high-severity security defects remain.
- No exposed private credentials are found.
- Supported mobile and desktop layouts pass visual checks.
- Important accessibility checks pass.
- Legal policies are approved and published.
- Backup and restoration procedures are documented and tested.
- Production deployment is verified.
- Analytics and consent behavior match the approved policy.

Establish measurable targets for the number of successful test scenarios, performance, availability and launch readiness.

### Mandatory launch checklist

A release must not be labelled READY FOR PRODUCTION until:

- [ ] V1 scope has been approved.
- [ ] Artist content and assets have been supplied or placeholders are clearly identified.
- [ ] Public content has received approval.
- [ ] Legal policies have been reviewed and approved.
- [ ] Commission business rules have been approved.
- [ ] Admin roles and permissions have been tested.
- [ ] Secrets and environment variables have been verified.
- [ ] Database and file storage have been verified.
- [ ] Notifications have been tested, including failure behavior.
- [ ] Responsive and browser testing has been completed.
- [ ] Accessibility testing has been completed.
- [ ] Performance targets have been measured.
- [ ] Backup and recovery have been tested.
- [ ] Monitoring and operational ownership have been assigned.
- [ ] Production deployment has been verified.
- [ ] Critical and high-severity defects have been resolved or explicitly accepted through a documented exception.

The final release report must distinguish between completed, verified, partially verified, deferred and untested items.

## 27.14 Product Decision Register — No Silent Assumptions

Maintain a central `PRODUCT_DECISIONS.md` file.

Every significant product or business decision must have:
- Unique decision ID.
- Decision title.
- Description.
- Available options.
- Recommended option.
- Reason for recommendation.
- Cost and operational implications.
- Security and privacy implications.
- Decision owner.
- Approval status.
- Date approved.
- Related requirements and implementation tasks.

### V1 requirement traceability

Maintain `REQUIREMENTS.md` as the authoritative V1 traceability register. Each approved V1 requirement must have:

- A stable requirement ID.
- A concise requirement statement and scope classification.
- Its related product-decision ID(s).
- Implementation module(s) and source-file location(s).
- Relevant database, API, storage and integration impact.
- Test case or verification activity, evidence location and current evidence-based status.
- Acceptance criteria, owner and release target.
- A clear deferred, blocked or exception record where the requirement is not fully delivered.

No V1 requirement may be marked complete solely because it appears in a plan, a user interface or a product decision. Its status must match the available implementation and verification evidence.

Use these statuses:
- PROPOSED.
- AWAITING USER APPROVAL.
- APPROVED.
- REJECTED.
- DEFERRED.
- SUPERSEDED.

The agent must never treat a recommendation as an approved decision.

When information is missing:
1. Identify the exact missing decision.
2. Explain why it matters.
3. Recommend a sensible default.
4. Explain trade-offs and costs.
5. Ask the user for approval when the decision affects scope, money, legal commitments, customer experience, security or production behavior.

The agent may continue independent, already-approved work while a decision is pending. It must not implement dependent functionality based on an unapproved assumption.

## 27.15 Final Scope and Execution Control

The approved V1 scope, product decision register, mandatory safeguards and existing session approval gate must work together.

The following priority order applies:

1. Security, privacy, data integrity and legal safeguards.
2. Approved V1 functionality.
3. Reliability, accessibility, performance and deployment requirements.
4. Approved V1.1 improvements.
5. Approved V2 and future backlog items.

No AI agent may:
- Treat every future feature as a V1 requirement.
- Add unapproved functionality because it appears in the long-term vision.
- Invent business policies or artist information.
- Activate paid services without approval.
- Make legal, financial or operational commitments on behalf of the artist.
- Change the approved release scope without permission.
- Mark a release ready without evidence against the acceptance criteria.

Every development session must continue to follow the mandatory user approval gate in Section 24.

**FINAL PRINCIPLE: The product must be built according to approved decisions, not according to assumptions made by the AI agent. Clear scope, artist approval, measurable acceptance criteria and honest execution take priority over feature quantity.**

**Integrity rule: It is better to report “not done”, “not tested” or “blocked” than to provide a false success claim. Accuracy is more important than appearing productive.**

## 27.16 Delivery, Branching, Packaging and Run-Script Workflow

**Status of this section:** Added by user instruction on 2026-11-14. The workflow rules apply from now on. The scripts were implemented in session S-002a (approved by the user). The user's laptop is a MacBook Air (macOS), so the scripts target macOS first; Windows launchers are deferred until the user asks for them.

### Branching and version control
1. Every approved session works on its own branch named `feature/s-<NNN>-<short-topic>`. Never work directly on `main`.
2. `main` changes only when the user merges, normally through a Pull Request. The agent never merges to `main` on its own.
3. Pushing a session branch to GitHub is listed in the session proposal and needs the user's approval for that session. No force-push, no history rewrite, no deleting branches without separate approval (Section 24D).
4. Automatic push is allowed only where the environment really has GitHub access (for example a Claude Code cloud session). Where it does not, the agent prepares the commit, ZIP and Git bundle and gives the user the exact push commands or script. The agent must never claim a push succeeded unless it verified the result.

### Run scripts inside the project and ZIP
Once approved and implemented, the project root must contain scripts that remove manual copy-paste for the user:
- A root launcher (`run.sh`, macOS first; Windows launchers deferred) that opens a simple menu.
- `scripts/` containing: first-push, install-and-check (install, lint, typecheck, test, build, audit, then ask before starting the dev server), and package (build the ZIP and Git bundle).
- `npm run check` and `npm run package` shortcuts.

Script rules:
- No secrets, tokens or passwords inside scripts, ever. Use `.env.example` placeholders only.
- Any script that pushes, deletes, overwrites or deploys must show what it will do and require the user to type an explicit confirmation first.
- Scripts must print a PASS/FAIL summary and save a full log so the user can paste it back to the agent for diagnosis.
- Scripts must be syntax-checked and, where possible, executed by the agent. Anything that could not be executed in the agent's environment (for example PowerShell, `.cmd`, network steps) must be reported as untested.

### Mandatory end-of-session packaging
At the end of every session, before the session report, the agent must:
1. Update the scripts and documentation if the project changed.
2. Run a secret scan.
3. Regenerate the ZIP (excluding `node_modules`, `.next`, build caches, real `.env*` files and private data; including source, docs, migrations, scripts, public assets and `.env.example`) and a Git bundle containing all branches.
4. List the ZIP contents to confirm excluded files are absent and required files are present.
5. Tell the user the branch name, the commit ID and the single command that fetches and tests that branch.
6. Give the user every command needed to unzip, push, test and run the package, each command in its own separate code block, one command per block, so each can be copied on its own. This is the user's standing rule and applies to every ZIP, every session.
7. Record the packaging result truthfully in `TESTING.md`, `CHANGELOG.md` and `AI_AGENT_LOG.md`. The ZIP alone does not carry Git history, so the bundle or the GitHub branch is the history source.

### Terminology
Use "clone" or "pull" for getting the repository onto the user's laptop. "Fork" means copying a repository into a different GitHub account and is not what is needed here.

---

# FINAL OPERATING DIRECTIVE

This combined document is the single primary instruction set for the artist portfolio and commission platform. Part A defines what must be built. Part B defines how every task must be planned, approved, implemented, tested, secured, documented and reported.

At the start of each session: inspect without modifying → prepare a specific development plan → ask the user for permission → wait.

After approval: implement → build → test → detect → diagnose → repair → rebuild → retest → verify → document → report.

At the end: package the work per Section 27.16 (secret scan, ZIP, Git bundle, branch, commit ID, test command), stop, present the evidence-based report and propose the next session. Do not continue development until the user approves that next session.

No fake functionality. No exposed credentials. No unapproved changes. No fabricated tests. No false claims. No hidden failures. No silent scope expansion.

**The source code preserves the implementation. Documentation preserves the knowledge. Git preserves the history. Tests establish reliability. The agent log preserves accountability. User approval preserves control. Truthful reporting preserves trust.**

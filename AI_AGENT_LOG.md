# AI_AGENT_LOG.md  (append-only, chronological)

## S-001 - 2026-11-14
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (as stated by the host system prompt; not independently verifiable).
- Task (user approved): Phase 1 audit and foundation.
- Implemented: repo, docs, Next shell (unbuilt), i18n skeleton, tests, CI file, env example.
- Files: all files in repo root, src/, tests/, docs/, .github/ (created; nothing modified or deleted).
- Bugs fixed: npm test script dir->glob.
- Decisions: T-001..T-004.
- Tests: 5/5 node:test pass; partial tsc pass. Status: Partially tested.
- Not done: install, lint, build, run, reference inspection.
- Commit: see git log.
- Written by AI only; no human code.

## S-002a (partial) - 2026-11-14
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (per host system prompt; not independently verifiable).
- Task (user instruction): add delivery/branching/packaging workflow to main prompt file in the ZIP.
- Implemented: docs edit only (docs/MAIN_MASTER_PROMPT.md, AGENTS.md, CHANGELOG.md, TASKS.md, PRODUCT_DECISIONS.md, CURRENT_STATUS.md, this log).
- Not implemented: scripts and launchers (awaiting approval).
- Tests: none applicable to docs; npm test rerun (see TESTING.md). Status: Implemented (docs), scripts NOT started.
- Branch: feature/s-002a-main-prompt-update. Commit: see git log.

## S-002a (scripts) - 2026-11-14
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (per host system prompt; not independently verifiable).
- Task (user approved "YES APPROVED"): Mac scripts and launcher; record Mac test evidence; command-delivery rule.
- Implemented: scripts/*.sh, run.sh, npm run check/package, docs refresh, master prompt 27.16 update.
- Not implemented: package-lock.json commit, type:module, linter migration, Windows launchers.
- Bugs fixed: secret-scan false positive on .env.example placeholders.
- Tests: see TESTING.md. Status: Implemented + sandbox-tested; macOS run pending.
- Branch: feature/s-002a-main-prompt-update.

## S-002b - 2026-11-15
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (per host system prompt; not independently verifiable).
- Task (user approved "approvedd"): dependency security and script polish.
- Implemented: reviewed and committed package-lock.json; postcss override; check.sh WARN logic and lock note; docs.
- Not implemented: type:module, linter migration, npm audit fix, any Next upgrade.
- Bugs/decisions: sandbox test helper used bash features under sh (test harness only); reran under bash.
- Tests: see TESTING.md. Status: Implemented + sandbox-tested; macOS audit result pending.
- Branch: feature/s-002b-dependency-security (based on feature/s-002a-main-prompt-update at b982c59).

## S-002b repair - 2026-11-15
- Task: user's Mac install failed (EOVERRIDE). Root cause: my override range differed from the direct dependency.
- Fix: direct postcss ^8.5.10 + override $postcss. Reproduced and retested offline in the sandbox.
- Error owned: I did not reproduce the npm config check in the sandbox before shipping 02def56.
- Status: Implemented; macOS install result pending.

## S-003 - 2026-11-15
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (per host system prompt; not independently verifiable).
- Task (user approved; added: laptop and mobile, portrait and landscape): design system and landing page.
- Implemented: see CHANGELOG. Tests: see TESTING.md. Status: Implemented + sandbox-tested; macOS build/typecheck pending.
- Approval note: the user's last message amended the proposal and was treated as the go (they had approved S-003 earlier).
- Bugs found by browser tests and fixed: small brand tap target; menu hidden under artwork on sideways phones; oversized hero art.
- My test-harness mistakes (not product bugs): mutation runs without restoring files; scroll timing; hidden-element query.

## S-004 - 2026-11-15
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (per host system prompt; not independently verifiable).
- Task (user approved "work faster and accurate"): all public pages, polish, sitemap, script fixes.
- Implemented: see CHANGELOG. Tests: see TESTING.md. Status: Implemented + sandbox-tested; macOS build/typecheck pending.
- Choices the user did not answer, so defaults kept: system fonts, placeholder palette (no "approve palette v1"), no photos.
- My mistakes caught by my own checks: crawler could not see phone-width overflow (fixed, S-003 landing re-checked); one mutation run exceeded the time limit and left source half-changed, restored from backup and verified byte-identical.

## S-005 - 2026-11-24
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (per host system prompt; not independently verifiable).
- Task: the user (a student, budget 0) asked for a fully free design, a restricted admin portal that edits the site (works, pictures, About, Achievements, Services, Contact), and free internet deployment, and said "start working". Treated as approval to build the admin and content layer; hosting choice and account creation were NOT done and need the user's approval.
- Research: current free-plan limits of Vercel, Netlify, Supabase, Cloudinary, Resend and Cloudflare Pages (third-party 2026 comparisons; vendor pages where reachable). Result: docs/FREE_STACK.md.
- Implemented: see CHANGELOG. Tests: see TESTING.md.
- My mistakes caught by my own checks: 2 of 13 deliberate breaks first slipped through (fixed by adding tests); several test-script errors (stale test data, timing, wrong expectations), none were product bugs; I first dated the docs one day early.
- Limits stated to the user: "free for life" cannot be guaranteed; design keeps the move cost small.

## S-006 - 2026-12-01
- Agent: Claude, Anthropic. Model: Claude Sonnet 5.5 (per host system prompt; not independently verifiable).
- Task (user approved "approved for s 006"): launch readiness. The user had not yet reported the S-005 Mac run; I went ahead because they approved, and made the S-006 ZIP contain all of S-005 so one Mac test covers both.
- INCIDENT: the sandbox was reset between two steps; all uncommitted S-006 work and my test tooling were lost. Recovered by cloning the S-005 bundle (it was in the outputs folder) and rebuilding S-006 from my own records, then re-ran the tests, the 16 deliberate breaks and the browser test. The earlier public-page browser run was not repeated (components unchanged). Backups now saved after each chunk.
- Bugs found by tests: live checker rejected localhost when testing locally (fixed); Launch tab showed a stale result silently (fixed).
- My own error: one hollow test assertion, replaced.

# AGENTS.md - Rules for every AI coding agent and developer

Source of truth: `docs/MAIN_MASTER_PROMPT.md` (Part A product, Part B development rules). Read it.

## Start of every session (mandatory)
1. Read, in order: AGENTS.md, PROJECT_BRIEF.md, MASTER_PLAN.md, CURRENT_STATUS.md, CHANGELOG.md, DECISIONS.md, relevant ARCHITECTURE/SETUP/TESTING/SECURITY docs, AI_AGENT_LOG.md.
2. Inspect real source, Git history and migrations. Compare docs vs code. Note drift.
3. Inspect only. Do NOT modify. Prepare a specific session proposal (Section 24 of master prompt).
4. Ask the user for approval. WAIT. Earlier approval never carries over.

## After approval
Implement -> Build -> Test -> Inspect -> Detect -> Diagnose root cause -> Repair -> Rebuild -> Retest -> Regression -> Verify -> Document. Git checkpoint first. Stay in approved scope.

## Separate approval required immediately before
Data deletion, production migrations, credential changes, deploy/publish, real emails/WhatsApp, paid services/payments, Git history rewrite, stack/scope change.

## Non-negotiables
- No fake functionality, no fabricated content (bio, awards, reviews, translations, stats), no invented model names.
- No secrets in code, Git, logs or docs. `.env.example` placeholders only.
- No false claims. Report "not done / not tested / blocked" honestly. Status labels: implemented, tested, independently verified, deployed, unverified.
- Never weaken or delete tests to pass.
- Recommendation is not an approved decision (`PRODUCT_DECISIONS.md`).

## End of session
Update CURRENT_STATUS (HANDOFF), CHANGELOG, AI_AGENT_LOG, TASKS, TESTING, KNOWN_ISSUES, DECISIONS as needed. Present evidence-based report. Propose next session. Stop.

## Coding standards
TypeScript strict. Server-side validation and authorization. Small modules. Colours via CSS variables (admin-editable later). Reduced motion respected. Commit messages: conventional style.

## Delivery workflow (added S-002a, see docs/MAIN_MASTER_PROMPT.md section 27.16)
One branch per session `feature/s-NNN-topic`, never work on `main`. Push only if approved in the proposal and only where GitHub access really exists; never claim a push unverified. End of every session: update scripts/docs, secret scan, regenerate ZIP + Git bundle, list ZIP contents, report branch, commit ID and test command.

## Command delivery (user's standing rule, added S-002a)
Every time a ZIP is delivered, give ALL commands to unzip, push, test and run it, each command in its own code block, one command per block. Never combine commands in one block. Target machine: MacBook Air (macOS). Launcher: `bash run.sh`. Scripts live in `scripts/`.

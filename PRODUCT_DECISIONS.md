# PRODUCT_DECISIONS.md  (recommendation is NOT approval)

| ID | Title | Recommended | Status | Owner |
|---|---|---|---|---|
| D-001 | V1 scope (27.1 list; exclusions: payments, accounts, WhatsApp/OTP etc.; EN/KN/HI included) | Approve as proposed | AWAITING USER APPROVAL | Artist/user |
| D-002 | Tech stack: Next.js + Supabase + Cloudinary + Resend + Vercel | Approve (no existing repo found) | AWAITING USER APPROVAL | User |
| D-003 | Budget, timeline, monthly/annual cost limits | None invented; need user numbers | AWAITING USER INPUT | User |
| D-004 | Commission business rules (27.4): deposits, revisions, refunds, quoting | Manual quotes V1 | AWAITING USER INPUT | Artist |
| D-005 | Legal policies and jurisdiction (27.3): privacy, terms, cookies | Need counsel/artist review | AWAITING USER INPUT | Artist/legal |
| D-006 | Brand palette/typography | Placeholder tokens only | AWAITING ARTIST INPUT | Artist |

Per entry still to fill when decided: options, cost, security/privacy implications, date approved, related tasks.
| D-007 | Delivery workflow: session branches, packaged ZIP + bundle each session, run scripts in repo | As written in master prompt 27.16 | APPROVED by user instruction 2026-11-14 for the rule text; script implementation still needs approval | User |

| D-002 (revised 2026-11-24) | Stack | **Free-for-life stack**: GitHub + Cloudflare Pages (static) + content in Git + local admin tool. Supabase/Cloudinary/Resend/Vercel are NOT used. See docs/FREE_STACK.md | PROPOSED by agent; the user asked for a fully free design. AWAITING USER APPROVAL of the free stack and of creating free Cloudflare and GitHub accounts | User |
| D-003 (updated 2026-11-24) | Budget | **0** (the user is a student) | STATED BY USER | User |
| D-008 | Online admin / working enquiry form / reviews | Needs a server. Free options: Supabase free + keep-alive + weekly backup; or free form services. Not researched in detail | AWAITING USER DECISION after the free site is live | User |

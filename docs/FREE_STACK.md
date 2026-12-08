# FREE_STACK.md  (2026-11-24): how this site can run for 0 rupees

The owner is a student and cannot pay anything. Requirement: free, and as close to "for life" as honestly possible.

## What I checked (November 2026, third-party 2026 comparisons plus vendors' own pages where I could reach them)
| Service | Free plan today | Problem for a student with a commissions business |
|---|---|---|
| Vercel Hobby | free | Vercel's fair-use rules limit Hobby to non-commercial use. Paid commissions are commercial. Pro is $20 per user per month. |
| Netlify free | free, no card | Now credit-based; reports say sites pause when credits run out, and bandwidth and each deploy use credits. Frequent content edits burn credits. |
| Supabase free | 500 MB database, 1 GB files | Pauses after 7 days without activity and has no daily backups. Pro (no pause, backups) is $25 a month. |
| Cloudinary free | 25 credits a month | Fine at low traffic, but pictures and traffic share the same credits. |
| Resend free | 3,000 emails a month, 100 a day | Fine. Not needed yet. |
| GitHub Pages | free | Its terms limit sites that run a business. Not verified in this session, so not used. |
| **Cloudflare Pages** | **free static hosting, unlimited bandwidth, 500 builds a month, commercial use allowed, no card** | **None found. Chosen.** (Confirm limits on Cloudflare's own pricing page when you sign up.) |

## The design that follows (needs no database, so nothing can pause or expire)
1. **Content lives in Git.** `content/site.json` (all text, works, series) and `public/uploads/` (pictures, already shrunk to WebP) are ordinary files in the repository. Git history is a free backup of every edit.
2. **The website is a static export.** `npm run build:static` turns the Next.js site into plain files in `out/`. No server code runs for visitors, so there is nothing to attack or to pay for.
3. **The admin tool runs only on the artist's own laptop** (`npm run admin`, or option 5 of the launcher). It edits the content files. It is never uploaded, so it cannot be reached from the internet. That is how "admin access is not for everyone" is guaranteed.
4. **Publishing** = commit and push (option 6 of the launcher). Cloudflare Pages notices the push and rebuilds the site in about a minute. Visitors see the new version.

## Honest limits
- **Nobody can promise "free for life".** Companies change plans. What this design does is keep the risk small: the site is plain files plus Git, so it can move to any other static host (GitHub Pages, Netlify, a school server) in about an hour, and your data is always in your own repository.
- Editing needs the laptop (not a phone) and Git/GitHub.
- A custom domain such as `yourname.com` costs money. The free address is `<name>.pages.dev`.
- Things that need a server or a database are NOT covered yet: a working enquiry/commission form with private reference pictures, status tracking, reviews that visitors submit. Free options exist (a free Supabase project with a keep-alive job and a weekly backup into Git; or free form services). They are a later, separate decision (D-008).

## Cost summary
| Item | Cost |
|---|---|
| GitHub (repo, history, backups) | 0 |
| Cloudflare Pages (hosting) | 0 |
| Admin tool | 0 (runs on your laptop) |
| Domain | 0 with the free pages.dev address |

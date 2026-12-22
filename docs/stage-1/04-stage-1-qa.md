# Stage 1 QA and verification

Assert these gates before Stage 2. Do not scaffold the Astro repository until they pass.

## Gates

| # | Gate | Result | Evidence |
| --- | --- | --- | --- |
| 1 | Every public URL class is listed: pages, posts, projects, reviews, categories, tags, authors, media, feeds, search, 404s, redirects | Pass, with admin follow-up | REST totals, sitemaps, robots.txt, RSS, search URL, review URLs. Redirect export and author archives still need wp-admin / crawl. |
| 2 | WordPress admin audit items are evidenced or marked “needs WP admin access” | Pass | Public REST, HTML, and plugin paths recorded. Theme builder confirmed as Oxygen. Full plugin list, ACF groups, and Redirection export marked as needing admin. |
| 3 | Architecture names one hosting option, one content model, one forms approach, and the SSR exception list | Pass | Hosting: Cloudflare Workers Static Assets. Content: Keystatic over Git collections. Forms: Worker + Turnstile + HubSpot. SSR: Keystatic admin routes, optional PageSpeed proxy, optional AI demo backends. |
| 4 | Open questions are numbered, with a default assumption for each | Pass | Decisions are recorded in `03-open-questions.md`. Named people, Slack channel, and Keystatic Cloud owner can follow in Stage 2. |
| 5 | No Astro implementation files are written in Stage 1 | Pass | Workspace contains Stage 1 docs only. |

## What Stage 1 did not verify

These need credentials or a licensed crawler, and stay open for Phase 0 execution:

- Screaming Frog crawl of every URL, including orphans
- Google Search Console and GA4 90-day baseline
- Redirection plugin export
- Full plugin, ACF, and user-role audit
- Form submission path inside HubSpot
- Core Web Vitals field data
- Registrar login test, although Digital Mavens has confirmed it controls the registrar

## Exit criteria for moving to Stage 2

1. Decision questions answered. This is done.
2. Access can be granted for wp-admin, GSC, GA4, HubSpot, and Cloudflare.
3. `mavensai.com.au` is out of this launch, with a later shared Astro setup planned.

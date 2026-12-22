# Budget and effort estimate

Team of 3. Figures are delivery effort, not agency sell rates.

## Effort

| Workstream | Low | Likely | High |
| --- | --- | --- | --- |
| Discovery completion | 3 days | 5 days | 8 days |
| Foundation, CI, Keystatic | 4 days | 6 days | 9 days |
| Design system and templates | 6 days | 9 days | 14 days |
| Content and media migration | 6 days | 9 days | 14 days |
| Forms, tags, SEO, redirects | 3 days | 5 days | 8 days |
| QA, UAT, cutover, hypercare | 5 days | 7 days | 10 days |
| **Total** | **27 days** | **41 days** | **63 days** |

Late January is achievable only if scope stays frozen and access arrives immediately.

## Tooling

Use free or low-cost tools first.

| Tool | Purpose | Cost assumption |
| --- | --- | --- |
| GitHub | Repo, Actions, Dependabot | Existing org |
| xCloud Node SSR | Hosting and staging | Low |
| Cloudflare | DNS, optional CDN, Turnstile | Low |
| Keystatic Cloud | Editor login | Free for up to 3 users |
| pnpm, Astro, Playwright, Lighthouse CI, axe | Build and QA | Free |
| Screaming Frog | Crawl | Free mode or paid licence if URL count requires it |
| Slack | Deploy alerts | Existing workspace |

## Assumptions

- No ecommerce, membership, or comments rebuild
- `/ai-demo/*` stays out of launch scope
- `mavensai.com.au` is a later project
- HubSpot remains the CRM
- Design refresh reuses brand identity
- WordPress stays live on xCloud until cutover

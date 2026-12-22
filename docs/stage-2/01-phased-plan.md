# Phased plan

**Launch target:** late January 2027  
**Office closed:** 24 December 2026 to 5 January 2027  
**Team:** IT Project Manager, technical lead, content owner

## Phases

| Phase | Window | Outcome | Depends on |
| --- | --- | --- | --- |
| 0. Discovery completion | 21 Dec 2026 to 9 Jan 2027 | Crawl, GSC/GA4 baseline, admin audit, redirect export | Access grants |
| 1. Foundation | 21 Dec 2026 to 9 Jan 2027 | Repo, CI, Keystatic, staging skeleton | Stage 2 scaffold |
| 2. Design system and templates | 5 Jan to 16 Jan 2027 | Refreshed components and page templates | Figma reference, brand tokens |
| 3. Content migration | 8 Jan to 20 Jan 2027 | Pages, posts, projects, reviews, media, redirects | Phase 0 inventory |
| 4. QA and UAT | 16 Jan to 23 Jan 2027 | Test plan complete, defects triaged, sign-off | Staging URL |
| 5. Cutover | Late January 2027 | DNS switch, sitemap submit, hypercare start | Go/no-go |
| 6. Hypercare | 7 days after launch | 404s, rankings, traffic, forms | Production live |

Holiday note: scaffolding and documentation can proceed now. Content sign-off and UAT wait until the team returns on 5 January 2027.

## Milestones

1. Stage 2 foundation builds locally
2. Staging URL available
3. Design system approved
4. URL inventory signed off
5. Staging content complete
6. UAT sign-off
7. Production launch
8. Hypercare complete

## RACI

| Work | IT Project Manager | Technical lead | Content owner |
| --- | --- | --- | --- |
| Scope, timeline, status | A/R | C | C |
| Access and vendors | A | R | C |
| Architecture, CI, Cloudflare | C | A/R | I |
| Design refresh | C | R | A |
| Content migration | C | R | A |
| SEO baseline and redirects | C | R | A |
| Forms, HubSpot, tags, consent | C | R | A |
| UAT | A | C | R |
| Cutover go/no-go | A | R | C |
| Hypercare | A | R | C |

R = responsible, A = accountable, C = consulted, I = informed.

## Dependencies

- wp-admin, GSC, GA4, HubSpot, Cloudflare, GitHub
- Keystatic Cloud team and project
- Slack channel for deploy alerts
- Named people for the three roles
- Current-site Figma as brand reference

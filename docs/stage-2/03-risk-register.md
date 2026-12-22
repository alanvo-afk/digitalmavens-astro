# Risk register

| ID | Risk | Impact | Likelihood | Mitigation | Owner |
| --- | --- | --- | --- | --- | --- |
| R1 | Organic traffic loss | High | Medium | Preserve URLs, 90-day baseline, crawl diff, 301 map, hypercare | Technical lead |
| R2 | Oxygen layouts cannot be exported cleanly | High | High | Rebuild templates. Do not scrape Oxygen HTML as source of truth | Technical lead |
| R3 | Late January window after holiday closure | High | High | Freeze scope, staging first, UAT after 5 January | IT Project Manager |
| R4 | DNS or email disruption | High | Low | Change only web records. Leave MX, SPF, DKIM, DMARC | Technical lead |
| R5 | AI-induced regressions | High | Medium | Schema checks, CODEOWNERS, PR template, preview review | Technical lead |
| R6 | HubSpot form regression | High | Medium | Staging end-to-end test with marketing | Content owner |
| R7 | Tag or consent regression | Medium | Medium | Consent Mode, GTM preview, no tags before consent | Content owner |
| R8 | Media bloat from 1,231 items | Medium | High | Import only referenced files | Technical lead |
| R9 | `/ai-demo/*` broken after cutover | Medium | Medium | Keep WordPress serving those paths, or 301 them | IT Project Manager |
| R10 | Keystatic local mode fails under Cloudflare `astro dev` | Medium | High | Node adapter for local dev; Cloudflare adapter for deploy | Technical lead |
| R11 | Sitemap gaps already exist | Medium | High | Include live posts missing from Rank Math | Technical lead |
| R12 | Scope creep from design refresh | Medium | Medium | Refresh templates, not a new information architecture | IT Project Manager |
| R13 | Missing GSC/GA4 baseline | High | Medium | Do not change URLs until baseline is exported | Content owner |

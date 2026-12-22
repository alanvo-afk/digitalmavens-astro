# Stage 1: Discovery, architecture, and open questions

**Project:** Migrate [digitalmavens.com.au](https://digitalmavens.com.au) from WordPress to Astro  
**Client:** Digital Mavens  
**Stage date:** 21 December 2026  
**Status:** Stage 1 complete. Stage 2 starts when you ask for the full delivery plan and repository artefacts.

This folder is the Stage 1 pack. It does not scaffold the Astro site, CI, or AI rule files.

## Documents

| Document | Purpose |
| --- | --- |
| [01-discovery-checklist-and-report.md](01-discovery-checklist-and-report.md) | Phase 0 method, public findings, risks, and recommended inventory |
| [02-architecture-recommendation.md](02-architecture-recommendation.md) | Target stack, comparison tables, and justified defaults |
| [03-open-questions.md](03-open-questions.md) | Answered decisions and remaining questions, each with a default |
| [04-stage-1-qa.md](04-stage-1-qa.md) | Stage 1 verification gates |

## Decisions already recorded

| Topic | Decision |
| --- | --- |
| Launch date | Move later. Build can start now and stay on demo/staging. |
| Design | Refresh. Keep brand identity; modernise layout, components, and UX. |
| Content editors | Mostly non-developers. A CMS UI is required. |
| Keystatic sign-in | Keystatic Cloud, so editors do not need GitHub accounts. |
| Forms | Keep HubSpot. |
| `/ai-demo/*` | Out of scope for launch. Leave those URLs on WordPress, or 301 them later. |
| `mavensai.com.au` | Not in this project. Plan a later shared Astro setup. |
| `/review/*` | Keep as public pages on the new site. |
| Launch window | Late January 2027 production launch. Staging before that. |
| URLs | Preserve post URLs at `/{slug}/` and project URLs at `/project/{slug}/`. |
| Junk pages | Retire `/test/`, `/sample-page/`, `/service-page/`, and `/tags/` with 301s. |
| Production deploy | Continuous deployment after checks pass. |
| Notifications | Slack. |
| Analytics | Keep GTM, GA4, Clarity, LinkedIn Insight, and Google Ads, loaded only after consent. |
| Chat to the Chief | Contact CTA to the HubSpot form, not a chatbot. |
| AU residency | No contractual AU-only rule. Use Cloudflare's Australian edge and disclose overseas processors. |
| Sitemap-gap posts | Keep `/improve-google-analytics-setup/` and `/toys-r-us-purely-online-retailer/`. |
| PageSpeed checker | Keep the page and rebuild the checker without exposing an API key. |
| Tool budget | Free or low-cost tools first. |
| GitHub | [https://github.com/alanvo-afk/digitalmavens-astro](https://github.com/alanvo-afk/digitalmavens-astro) |
| Registrar | Digital Mavens controls the registrar. |
| Access | wp-admin, Search Console, GA4, HubSpot, and Cloudflare access can be granted now. |
| Brand | Current-site Figma: [Digital Mavens Website](https://www.figma.com/design/Y1lKITgPhXMx2Wpcvlk9Zd/Digital-Mavens-Website?node-id=0-1). Open to a more modern look. |
| Repo | `alanvo-afk/digitalmavens-astro`, at least 1 approval |
| Team roles | IT Project Manager, technical lead, content owner |
| Tag and CRM owners | Marketing / content owner |
| Original brief date | 23/12/2026 is not viable. Office closed 24 December 2026 to 5 January 2027. |

## Stage 1 QA assertion

Stage 1 is complete when every gate in [04-stage-1-qa.md](04-stage-1-qa.md) passes. Those gates now pass. Stage 2 delivery documents and the Astro foundation are in [docs/stage-2/](../stage-2/README.md).

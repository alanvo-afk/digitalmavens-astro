# Open questions

Stage 1 decisions are recorded below. Stage 2 can start when you ask for it.

## Answered

| # | Question | Answer |
| --- | --- | --- |
| 1 | Launch date: keep 23/12/2026, or move later? | Move launch later. Build can start now and stay on demo/staging. |
| 2 | Design: faithful clone, refresh, or hybrid? | Design refresh. Keep brand identity; modernise layout, components, and UX. Current-site Figma is a reference, not a constraint. |
| 3 | Who edits content weekly? | Mostly non-developers. A CMS UI is required. Use Keystatic. |
| 25 | Keystatic sign-in | Keystatic Cloud. Editors do not need GitHub accounts. |
| 6 | Where should form submissions go? | Keep HubSpot. Portal `4860759`. |
| 8 | Are `/ai-demo/*` pages in scope? | Out of scope for launch. Leave those URLs on WordPress, or 301 them later. |
| 13 | Is `mavensai.com.au` in scope? | Not now. Plan a later shared Astro setup. Keep the header link. |
| 10 | Are `/review/*` URLs public? | Yes. Keep `/review/{slug}/`. |
| 21 | Target launch window | Late January 2027 production launch. |
| 11 | Preserve post and project URLs? | Yes. Posts stay at `/{slug}/`. Projects stay at `/project/{slug}/`. |
| 12 | Retire junk pages? | Yes. 301 `/test/`, `/sample-page/`, `/service-page/`, and `/tags/` to `/` or `/blog/`. |
| 14 | Production deploy model | Continuous deployment to production after checks pass. |
| 15 | Notification channel | Slack. |
| 7 | Analytics tags | Keep GTM, GA4, Clarity, LinkedIn Insight, and Google Ads, loaded only after consent. |
| 9 | What is “Chat to the Chief”? | Contact CTA to the HubSpot form, not a chatbot. |
| 16 | AU data residency | No contractual AU-only rule. Use Cloudflare's Australian edge and disclose overseas processors. |
| 22 | Keep sitemap-gap posts? | Yes. Keep `/improve-google-analytics-setup/` and `/toys-r-us-purely-online-retailer/`. |
| 23 | PageSpeed checker | Keep the page and rebuild the checker without exposing an API key. |
| 17 | Tool budget | Free or low-cost tools first. |
| 4 | GitHub | Repo: `alanvo-afk/digitalmavens-astro`. At least 1 approval. |
| 5 | DNS and registrar | DNS is on Cloudflare. Digital Mavens controls the registrar. |
| 19 | Phase 0 access | Yes. wp-admin, Search Console, GA4, HubSpot, and Cloudflare access can be granted now. |
| 20 | Brand assets | Current-site Figma: [Digital Mavens Website](https://www.figma.com/design/Y1lKITgPhXMx2Wpcvlk9Zd/Digital-Mavens-Website?node-id=0-1). |
| 18 | Team roles | IT Project Manager, technical lead, and content owner. |
| 24 | Tag and CRM admin owners | Marketing / content owner. |

## Still useful, not blocking Stage 2

| Item | Status |
| --- | --- |
| Named people for the 3 roles | Not yet provided |
| Slack workspace and channel | Not yet provided |
| Keystatic Cloud account owner | Not yet provided |

## Access to grant for Phase 0

- WordPress admin on xCloud
- Cloudflare account for `digitalmavens.com.au`
- Domain registrar, already confirmed as Digital Mavens controlled
- Google Search Console, GA4, GTM
- HubSpot portal `4860759`
- GitHub repo `alanvo-afk/digitalmavens-astro`
- Figma file for the current site
- Keystatic Cloud, once created

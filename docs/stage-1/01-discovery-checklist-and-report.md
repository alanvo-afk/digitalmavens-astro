# Discovery checklist and preliminary report

**Site:** [https://digitalmavens.com.au](https://digitalmavens.com.au)  
**Audit date:** 21 December 2026  
**Method so far:** public crawl substitutes: REST API, Rank Math sitemaps, DNS, response headers, browser inspection  
**Still required:** Screaming Frog or Sitebulb, wp-admin, GSC, GA4

This is a preliminary Discovery Report. It is enough to start architecture and staging work. It is not a signed-off URL inventory.

## 1. Content inventory

### Method

1. Crawl the live site with Screaming Frog or Sitebulb.
2. Export URL, status, indexability, canonical, title, meta description, H1/H2, word count, inlinks, outlinks, images, alt text.
3. Reconcile the crawl with:
   - `/sitemap_index.xml`
   - `/post-sitemap.xml`
   - `/page-sitemap.xml`
   - `/project-sitemap.xml`
   - `/category-sitemap.xml`
   - `/feed/`
   - REST collections
4. Include URL classes that Rank Math currently omits.
5. Give every URL a keep / merge / 301 / retire decision.

### Checklist

- [ ] Full crawl, including orphans
- [ ] Status codes, redirect chains, trailing-slash consistency
- [ ] Canonicals, titles, meta descriptions, headings
- [ ] Image inventory and missing alt text
- [ ] Internal link graph
- [ ] Pagination: `/blog/page/2/`, category archives
- [ ] Search results `/?s=`
- [ ] 404 sample
- [ ] Media attachment URLs
- [ ] Christmas notice and campaign URLs
- [x] Sitemap vs REST reconciliation started
- [x] Review URLs identified
- [x] Tag and category URL classes identified

### Public inventory snapshot

| URL class | Public count | In Rank Math sitemap? | Notes |
| --- | --- | --- | --- |
| Pages | 33 published | Yes, 33 URLs including home | Includes junk pages and AI demos |
| Posts | 64 published | Post sitemap loc count: 62 | Two live posts missing from sitemap |
| Projects | 48 published | Yes, project sitemap | Custom post type `project` |
| Reviews | 3 published | No | `/review/stegbar/`, `/review/regency-screens/`, `/review/tobacco-market/` |
| Categories | 14 | Category sitemap lists the public set | `uncategorized` has 0 posts |
| Tags | 50 | No tag sitemap observed | `/tags/` is a public page |
| Media | 1,231 | No | Filter unused files before import |
| Feeds | `/feed/` | n/a | RSS is live, `en-AU` |
| Search | `/?s=` | n/a | WordPress search works |
| Authors | Unknown | Needs crawl | Users REST is 401 without auth |
| Redirects | Unknown | Needs admin | Redirection REST is 401 without auth |

### Confirmed sitemap gaps

These posts return 200 and are missing from `/post-sitemap.xml`:

- `/improve-google-analytics-setup/`
- `/toys-r-us-purely-online-retailer/`

### URL patterns to preserve

| Type | Pattern | Example |
| --- | --- | --- |
| Home | `/` | `/` |
| Page | `/{slug}/` | `/web-development/` |
| Post | `/{slug}/` | `/shopify-payments-payout-timing-in-australia/` |
| Project | `/project/{slug}/` | `/project/ventora-shopify-replatforming/` |
| Review | `/review/{slug}/` | `/review/stegbar/` |
| Category | `/category/{slug}/` | `/category/shopify/` |
| Tag | `/tag/{slug}/` | `/tag/shopify/` |
| Blog index | `/blog/` | `/blog/` |
| Work index | `/work/` | `/work/` |
| Nested demo | `/ai-demo/{slug}/` | `/ai-demo/web-assistant/` |

Trailing slashes are in use. Keep them.

### Slug and title mismatches

- `/happy-6th-anniversary-as-a-shopify-partner/` currently titles the post “Happy 8th Anniversary as a Shopify Partner!”
- Home page slug in WordPress is `home-v2`, public URL is `/`

### Candidate retire list

These are published and appear in the public page sitemap or navigation:

- `/test/`
- `/sample-page/`
- `/service-page/`
- `/tags/` unless tag archives stay

Decision: retire these URLs and 301 them to `/` or `/blog/`.

### Recommended page and component inventory

**Templates**

- Home
- Service
- Work index
- Case study
- Blog index
- Article
- Contact
- Legal
- AI / demo landing
- Search
- 404

**Components**

- Header, mega-menu or services menu, footer
- Hero, CTA, logo strip, stats
- Service card, case-study card, article card
- Testimonial
- Contact form
- Consent banner
- SEO head
- Breadcrumbs
- Related content
- Partner / technology logos

**Service pages currently published**

- `/digital-strategy/`
- `/web-development/`
- `/ecommerce-development/`
- `/shopify-solutions/`
- `/shopify-b2b/`
- `/digital-marketing/`
- `/ecommerce-audit/`
- `/ecommerce-copilot-program/`
- `/digital-marketing-copilot-program/`
- `/wordpress-website-performance/`
- `/ai-implementation/`
- `/ai-agent/`
- `/klaviyo-premium-partner/`
- `/gorgias-partner/`
- `/virtual-shopping/`
- `/ai-powered-tenders-pricing-portal/`
- `/corporate-policy-agent/`

## 2. WordPress audit

### Evidenced without admin

| Item | Finding |
| --- | --- |
| CMS | WordPress 7.1.4 |
| Language | `en-AU` |
| Hosting signals | xCloud magic-login namespace; leftover GUIDs on `digitalmavenscomau.1wp.site` |
| CDN / DNS | Cloudflare. Nameservers `george.ns.cloudflare.com`, `meadow.ns.cloudflare.com` |
| Theme | Blankslate, with Oxygen’s `oxygen-is-not-a-theme` |
| Page builder | **Oxygen**, plus OxyExtras and WP Grid Builder |
| SEO | Rank Math |
| Redirects | Redirection plugin present |
| Security | Wordfence and Wordfence Login Security |
| Tags | GTM4WP |
| Other plugins seen in REST | Duplicate Post, ACF (`acf` object present, `_acf_changed` on reviews) |
| Custom post types | `project`, `review` |
| Custom page templates | `digitalmavens-website-chat.php`, `digitalmavens-floorplan-reader.php`, `digitalmavens-ajax-api.php`, `digitalmavens-pricing-templates.php`, `digitalmavens-master-list.php`, `digitalmavens-pricing-calculator.php` |
| Comments | Closed on sampled posts |
| Forms | HubSpot embed, not a native WordPress form |
| Search | Default WordPress search form |

Oxygen stores layouts in the database. Automated HTML-to-Markdown conversion will not reproduce the current design. A design refresh is the right migration path.

### Needs wp-admin

- [ ] Full active and inactive plugin list, versions, licences
- [ ] Confirm no Elementor, Divi, or WPBakery
- [ ] ACF field groups and which templates consume them
- [ ] Oxygen templates, reusable parts, and global styles
- [ ] Menus, including leftover items such as Sample Page and test
- [ ] Redirection export
- [ ] User roles and publishers
- [ ] Backup location and a restore test on xCloud
- [ ] Whether WPForms or Contact Form 7 are installed but unused. Public HTML contains those strings, but the live contact form is HubSpot

## 3. Dynamic functionality

| Current feature | Evidence | Recommendation |
| --- | --- | --- |
| Contact form | HubSpot iframe on `/contact-us/` | Native form + Worker + Turnstile + HubSpot |
| Chat to the Chief | Link to `/contact-us/#chat-to-the-chief` | Keep as contact CTA unless a booking tool is confirmed |
| Site search | `/?s=` | Pagefind |
| Comments | Closed | Do not rebuild |
| AI demos | `/ai-demo/*` and custom PHP templates | Inventory each demo. `/ai-demo/api-v1/` currently returns JSON |
| PageSpeed checker | `/wordpress-website-performance/` | Rebuild without exposing an API key, or replace |
| Blog and RSS | `/blog/`, `/feed/` | Astro collection + RSS |
| Work | `/work/`, `/project/*` | Case study collection |
| Reviews | Thin `/review/*` pages | Keep public at `/review/{slug}/`. Improve the page content during the refresh |
| Ecommerce, membership, gated content | None seen publicly | Confirm in admin. Assume none |
| Cookie consent | No banner detected | Add consent + Consent Mode |

## 4. SEO baseline

### Captured publicly

- robots.txt allows crawl except `/wp-admin/` and `/cdn-cgi/`, and points to `/sitemap_index.xml`
- Canonicals present on sampled pages
- Rank Math robots meta: `follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large`
- JSON-LD includes Place, Organization / ProfessionalService, address in St Leonards
- Open Graph present
- `og:locale` is `en_US` while the document language is `en-AU`
- Homepage H1 is “Digital Strategy”, not the agency name
- Homepage: 15 of 27 images missing alt text
- Two live posts missing from the post sitemap
- Reviews missing from the sitemap

### Still required

- [ ] GSC 90-day queries, pages, coverage, CWV, sitemaps, manual actions
- [ ] GA4 landing pages, source/medium, conversions, form events
- [ ] Backlinks from GSC, plus Ahrefs or Semrush if available
- [ ] Top landing pages that must keep their URLs
- [ ] Lighthouse / PageSpeed field and lab scores. Public PSI fetch was rate-limited on 21 December 2026

Success metrics from the brief still stand: Lighthouse 90+, Core Web Vitals passing, no organic traffic loss against a 90-day baseline.

## 5. Compliance

| Area | Finding | Action |
| --- | --- | --- |
| Privacy Act / APPs | `/legal/` still mentions purchases, forums, comments, and a placeholder `[email protected]` | Rewrite before launch |
| Collection notice | Contact form has no visible collection notice in the public snapshot | Add notice and privacy link beside the form |
| Cookies | GTM, GA4, Clarity, LinkedIn, Ads load with no consent banner detected | Add consent and Consent Mode |
| Spam Act | Unknown whether forms subscribe people | Confirm HubSpot workflow |
| Accessibility | WCAG 2.2 AA target. Current issues include missing alt text, multiple H1s on contact, HubSpot iframe | Build to AA and test with axe |
| Overseas disclosure | HubSpot, Google, Microsoft, LinkedIn process data outside a simple AU-only model | Disclose in the privacy policy |

## 6. Access and ownership

| Asset | Public finding | Owner still needed |
| --- | --- | --- |
| Domain | `digitalmavens.com.au` | Digital Mavens controls the registrar |
| DNS | Cloudflare nameservers | Cloudflare account owner |
| Apex and www | Both resolve to Cloudflare anycast addresses | Confirm www to apex redirect |
| Hosting | xCloud for WordPress | xCloud account owner |
| SSL | HTTPS via Cloudflare. HSTS preload header present | Confirm certificate mode |
| Email | Google Workspace MX. SPF `include:_spf.google.com`. DKIM `google._domainkey`. DMARC `p=none` with Cloudflare and local rua | Do not change MX, SPF, DKIM, or DMARC during cutover |
| Microsoft verification | `MS=` TXT record present | Confirm Microsoft 365 is unused or still required |
| Search Console | Two Google verification TXT records | GSC owner |
| GitHub | [https://github.com/alanvo-afk/digitalmavens-astro](https://github.com/alanvo-afk/digitalmavens-astro) | Repo name and approvers |
| HubSpot | Portal `4860759` | Portal admin |
| Related site | `mavensai.com.au` is a separate WordPress site | Later shared Astro setup, not this launch |

Email records must stay untouched when the website origin moves from xCloud to Cloudflare Workers.

## 7. Migration scope

### In scope

- Public marketing site, blog, work, legal, contact
- URL preservation and 301 map
- Media used by those pages
- Forms, search, SEO, analytics, consent
- Staging site on Cloudflare
- Keystatic CMS for non-developer editors
- AI editing guardrails in Stage 2

### Out of scope for this launch

- `/ai-demo/*`, including `/ai-demo/api-v1/`
- `mavensai.com.au` rebuild. Keep the header link. Plan a later shared Astro setup
- WordPress admin rebuild
- New CRM
- Ecommerce, membership, comments

If `/ai-demo/*` must keep working after the marketing site moves to Astro, WordPress has to keep serving those paths, or they need 301s. That decision belongs in the cutover runbook.

### Risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| SEO loss | Root-level post URLs, sitemap gaps, thin archives | Preserve slugs, crawl diff, 301 map, 90-day baseline |
| Oxygen lock-in | Layouts are not portable Markdown | Rebuild templates. Do not attempt a visual scrape as the source of truth |
| AI demo PHP | Custom templates and a public JSON endpoint | Out of scope for launch. Keep WordPress serving those paths, or 301 them |
| Late January launch | Office closed until 5 January 2027, then about three weeks to launch | Freeze scope, start staging immediately, keep WordPress live until go/no-go |
| Form regression | Leads currently go to HubSpot | End-to-end HubSpot test on staging |
| Tag and consent regression | Several marketing tags, no banner | Consent Mode and GTM preview |
| Media bloat | 1,231 media items | Import only referenced files |
| DNS / email | Google MX and Microsoft TXT | Change only web records |
| Holiday window | Office closed 24 December 2026 to 5 January 2027 | Staging only until the team returns |
| AI-induced regressions | Multiple people editing with Cursor and Claude Code | Stage 2 rules, schema checks, CODEOWNERS |

## 8. Recommended next actions

1. Grant wp-admin, GSC, GA4, HubSpot, and Cloudflare access.
2. Run the Screaming Frog crawl and export the Redirection rules.
3. Capture the 90-day SEO baseline before any URL changes.
4. Use the current-site Figma as brand reference, then propose a more modern visual system for the refresh.
5. Start Stage 2: full delivery plan and repository artefacts.
6. Start the Astro staging build after Stage 2 artefacts are approved.

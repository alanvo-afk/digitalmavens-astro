# Architecture recommendation

Default to the simplest option that meets the requirements.

**Recorded decisions**

- Design refresh, not a faithful Oxygen clone
- Build now, stay on demo/staging, launch after the holiday period
- Hosting preference: Cloudflare
- Git provider: GitHub
- Prefer open-source, low-maintenance tooling, and avoid vendor lock-in
- Content editors are mostly non-developers, so a CMS UI is required
- Keystatic Cloud for editor sign-in
- Form submissions stay in HubSpot
- `/ai-demo/*` is out of scope for launch
- `mavensai.com.au` is a later shared-Astro candidate, not part of this launch
- `/review/{slug}/` stays public
- Target production launch: late January 2027

## Recommended stack

| Layer | Recommendation |
| --- | --- |
| Framework | Astro latest stable, currently 7.5.x, TypeScript strict |
| Rendering | Static output (`output: 'static'`) by default |
| Content | Content collections in `src/content.config.ts` with `glob()` loaders and Zod schemas |
| Markup | Markdown by default. MDX only where a page needs components |
| Styling | Tailwind CSS with design tokens in one place |
| Hosting | Cloudflare Workers Static Assets |
| DNS | Keep Cloudflare |
| WordPress during build | Leave xCloud untouched until cutover |
| Forms | Native accessible form, Cloudflare Worker, Turnstile, HubSpot |
| Search | Pagefind |
| Images | `astro:assets`, explicit dimensions, WebP/AVIF |
| SEO | Shared SEO component, sitemap, robots.txt, canonicals, Open Graph, JSON-LD, RSS |
| Redirects | Version-controlled map, tested in CI |
| Analytics | GTM, GA4, Clarity, LinkedIn Insight, and Google Ads after consent |
| CMS | Keystatic as the editor UI. Git Markdown and Content Collections remain the source of truth |
| Package manager | pnpm, lockfile committed, Node pinned |
| CI | GitHub Actions |

## SSR exception list

The public site stays static. On-demand rendering is limited to:

1. Keystatic admin and API routes in production
2. A server-side PageSpeed proxy, because the checker stays and the API key must not be exposed
3. AI demo backends that need secrets, only if those demos later come back into scope

The contact form does **not** need Astro SSR. A Cloudflare Worker can accept the POST.

Because Keystatic is now required, the Cloudflare adapter is in scope for the admin routes only. Marketing pages, posts, and case studies stay prerendered.

## Astro setup

Use Astro 7 content collections, not the pre-Astro 5 API.

- Config file: `src/content.config.ts`
- Loaders: `glob()` from `astro/loaders`
- Entry IDs: `entry.id`
- Rendering: `render(entry)` from `astro:content`

Collections:

| Collection | Source | URL |
| --- | --- | --- |
| `pages` | Marketing and legal pages | Preserve current slugs |
| `posts` | Blog | `/{slug}/` |
| `services` | Service pages | Current service URLs |
| `caseStudies` | Work / projects | `/project/{slug}/` |
| `reviews` | Testimonials | Keep `/review/{slug}/` |
| `team` | People | Used by About/Contact, not a public CPT unless needed |

`@astrojs/cloudflare` is required because Keystatic production admin needs on-demand routes. Public pages remain prerendered.

## Hosting comparison

| Criterion | Cloudflare Workers Static Assets | Netlify | Vercel |
| --- | --- | --- | --- |
| Fit with stated preference | Matches Cloudflare and current DNS | New vendor | New vendor |
| AU visitor performance | Strong Australian PoP coverage, including Sydney | Good | Good |
| Preview deployments | Yes | Yes | Yes |
| Forms, Turnstile, redirects | Native Workers, Turnstile, Bulk Redirects | Built-in forms | Functions |
| Cost for a brochure site | Low | Low to medium | Can grow with usage |
| AU data residency | Edge delivery in Australia. Strict AU-only processing needs the Enterprise Data Localization Suite | Limited AU residency controls | Limited AU residency controls |
| Lock-in | Low for static assets | Medium | Medium |
| Current guidance | Cloudflare and Astro steer new projects to Workers. Pages is the legacy path | Supported | Supported |

**Recommendation:** Cloudflare Workers Static Assets.

Keep DNS on Cloudflare. Do not host the Astro site on xCloud. Keep xCloud only as the WordPress origin during the parallel run, then as a read-only backup after cutover.

Cloudflare Pages can still serve a static site, but it is no longer the recommended target for new Astro projects. Workers Static Assets gives preview URLs, cache purge, and a clean path if a Worker is later needed for forms.

## Content editing comparison

| Model | Pros | Cons | Fit |
| --- | --- | --- | --- |
| Git Markdown/MDX only | Simplest, no vendor, works well with Cursor and Claude Code | Non-developers struggle | Not sufficient now that editors are mostly non-developers |
| Git-backed CMS (Keystatic, Decap, Tina, Sveltia) | Form UI over the same files, Git history retained | Extra auth and workflow | Required |
| Headless CMS (Sanity, Storyblok, Contentful) | Polished editor | Cost, lock-in, extra runtime or webhooks | Overkill unless `mavensai.com.au` later shares one editorial system |

**Recommendation:** Keystatic for editors, with Git + Content Collections as the system of record.

Keystatic is the best fit because it is TypeScript-first, stores content in the repo, and works with Astro collections. Cursor and Claude Code can still edit the same Markdown files. Avoid a headless CMS for this brochure site.

TinaCMS is the fallback if editors later need click-to-edit on the rendered page. Decap or Sveltia remain fallbacks if Keystatic GitHub auth proves too heavy.

Keystatic production admin needs the Cloudflare adapter. Public pages stay prerendered. Editors sign in with Keystatic Cloud, so they do not need GitHub accounts.

## Forms

Current state:

- Contact page uses a HubSpot embed
- Portal `4860759`
- Form `1c08c0e7-1be9-48e9-bf04-df7531cc6394`
- “Chat to the Chief” links to `/contact-us/#chat-to-the-chief`
- No Turnstile or reCAPTCHA was visible on the public page
- The HubSpot iframe fields were not exposed in the accessibility tree

| Option | Pros | Cons |
| --- | --- | --- |
| Keep HubSpot embed | No CRM remapping | Third-party iframe, weaker accessibility and performance control |
| Native form + Worker + HubSpot API | Accessible markup, Turnstile, CSP-friendly, still lands in HubSpot | Small Worker to maintain |
| Formspree or Web3Forms | Fast to add | Extra vendor, weaker HubSpot fit |

**Recommendation:** native form + Cloudflare Worker + Turnstile + HubSpot.

HubSpot is confirmed as the CRM. Do not introduce Formspree.

## Images

- Download all used media from `/wp-content/uploads/`
- Store originals in the repo or Cloudflare R2 if the library stays large. REST currently reports **1,231** media items, so unused files must be filtered before import
- Render with `astro:assets`
- Set width and height to prevent layout shift
- Output WebP/AVIF
- Write alt text. The homepage currently has 15 of 27 images without alt text

## SEO

- Preserve trailing slashes
- Preserve post URLs at `/{slug}/`
- Preserve project URLs at `/project/{slug}/`
- Shared SEO component for title, description, canonical, robots, Open Graph, Twitter card
- Set `og:locale` to `en_AU`. The live site currently emits `en_US`
- JSON-LD: `Organization` / `ProfessionalService`, `LocalBusiness`, `Article`, `BreadcrumbList`
- `@astrojs/sitemap` and `robots.txt`
- RSS at `/feed/` or `/rss.xml`, with a 301 from the WordPress feed URL if it changes
- One H1 per page. The homepage currently uses “Digital Strategy” as its only H1
- Fix Rank Math sitemap gaps during migration

## Analytics and tags

Live tags observed:

- GTM `GTM-5N6KNJ`
- GA4 `G-TKK2MXKNMJ`
- Microsoft Clarity
- LinkedIn Insight
- Google Ads conversion `16695969734`
- Cloudflare Web Analytics

**Recommendation:** keep GTM, GA4, Clarity, LinkedIn Insight, and Google Ads. Add a consent banner and Consent Mode. Load these tags only after consent.

No cookie banner was detected on the live site.

## Redirects

- Export the Redirection plugin before build
- Store the 301 map in Git
- Test every old URL in CI
- Include sitemap gaps, retired junk pages, `/ai-demo/*` handling, and `/wp-content/uploads/` if media paths change
- Keep `/review/{slug}/` unless a later decision changes that

## Security headers

Live homepage currently sends HSTS, `X-Frame-Options`, `X-Content-Type-Options`, and `X-XSS-Protection`. No Content-Security-Policy was observed.

The new site should add CSP, Referrer-Policy, Permissions-Policy, and a maintained HSTS policy. CSP must allow HubSpot, GTM, and Turnstile only as needed.

## Staging model

Because launch has moved:

1. Build in `alanvo-afk/digitalmavens-astro`
2. Preview every pull request
3. Deploy `main` to a staging hostname such as `staging.digitalmavens.com.au` or a `workers.dev` URL
4. Keep production WordPress live until cutover
5. After launch approval, merge to `main` deploys production continuously once checks pass
6. Send deploy and failure notifications to Slack
7. After cutover, either keep WordPress available for `/ai-demo/*` or 301 those URLs. Do not silently drop them
8. Keep the Astro content model portable enough for a later `mavensai.com.au` rebuild

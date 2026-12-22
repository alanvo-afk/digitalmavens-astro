# Migration approach

Oxygen stores layouts in the database. Templates will be rebuilt. Content will be exported and cleaned.

## By content type

| Type | Method | Notes |
| --- | --- | --- |
| Marketing pages | Manual rebuild into `pages` and `services` | Oxygen HTML is not portable |
| Posts | REST or WXR to Markdown | Keep `/{slug}/` |
| Projects | REST to Markdown | Keep `/project/{slug}/` |
| Reviews | REST to Markdown | Keep `/review/{slug}/` |
| Media | Download referenced files only | 1,231 library items; discard unused |
| Redirects | Plugin export plus junk-page map | Version-control and test |
| Menus | Manual | Drop Sample Page, test, service-page |

## Script outline

1. Export published posts, pages, projects, and reviews from `/wp-json/wp/v2/`
2. Convert HTML to Markdown
3. Write frontmatter that matches the Zod schemas
4. Download featured and in-content images that are actually referenced
5. Rewrite `/wp-content/uploads/` paths
6. Generate the redirect map for retired URLs
7. Fail the import if a required field is missing

## Parallel run

- WordPress on xCloud stays untouched
- Astro staging runs on xCloud Node SSR
- Cutover happens only after UAT
- After cutover, keep WordPress read-only for a defined backup period
- `/ai-demo/*` either stays on WordPress or is redirected. Do not silently drop those URLs

## URL rules

- Keep trailing slashes
- Keep posts at the root
- Keep projects and reviews on their current prefixes
- 301 `/test/`, `/sample-page/`, `/service-page/`, and `/tags/`
- Keep `/improve-google-analytics-setup/` and `/toys-r-us-purely-online-retailer/`

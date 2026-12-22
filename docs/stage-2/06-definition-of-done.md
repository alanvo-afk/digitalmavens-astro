# Definition of Done

## Page

- URL and trailing slash match the agreed inventory
- Title, meta description, canonical, Open Graph, and one H1
- Content lives in a collection and passes the Zod schema
- Images use `astro:assets` or approved remote images, with alt text and dimensions
- Internal links resolve
- Keyboard access, labels, and contrast meet WCAG 2.2 AA for the page
- Indexed pages appear in the sitemap
- Preview reviewed before merge

## Component

- Reuses design tokens
- No one-off markup where a component exists
- Accessible name, focus state, and semantics
- Documented props
- Used by at least one template or story page

## Release

- Pull request approved
- Lint, `astro check`, build, tests, redirects, and Lighthouse CI pass
- Staging smoke tests pass
- No known critical or high vulnerabilities
- Rollback path confirmed
- Slack notification path configured or explicitly deferred

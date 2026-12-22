# Work breakdown and backlog

## Work breakdown

1. Project controls
2. Access and baseline
3. Repository and CI
4. Design system
5. Templates and collections
6. Content migration
7. Forms, search, tags, consent
8. SEO and redirects
9. QA and UAT
10. Cutover and hypercare
11. Training and handover

## Epics and stories

### E1. Foundation

- As a developer, I can install, check, and build the site locally.  
  Acceptance: `pnpm install`, `pnpm check`, and `pnpm build` succeed.
- As an editor, I can open `/keystatic` and edit a draft locally.  
  Acceptance: Keystatic admin loads and can save a sample entry.

### E2. Design refresh

- As a visitor, I see a modern Digital Mavens site that keeps the brand.  
  Acceptance: header, footer, home, service, article, case study, review, and contact templates exist and pass accessibility checks.

### E3. Content

- As an editor, I can update a service page without a developer.  
  Acceptance: Keystatic fields match the Zod schema and a bad entry fails the build.
- As SEO, I keep current post, project, and review URLs.  
  Acceptance: `/{slug}/`, `/project/{slug}/`, and `/review/{slug}/` resolve.

### E4. Leads and measurement

- As a prospect, I can submit the contact form.  
  Acceptance: Turnstile passes, HubSpot receives the enquiry, and a collection notice is visible.
- As marketing, tags load only after consent.  
  Acceptance: GTM, GA4, Clarity, LinkedIn, and Ads do not fire before consent.

### E5. Launch

- As the PM, I can roll back in under 5 minutes.  
  Acceptance: previous Worker version can be restored and smoke-tested.
- As SEO, old URLs either resolve or 301.  
  Acceptance: redirect tests pass in CI.

## Sample acceptance criteria for a migrated page

- URL unchanged, including trailing slash
- Unique title and meta description
- One H1
- Canonical matches the public URL
- Images have alt text and dimensions
- Internal links resolve
- Page is in the sitemap if it should be indexed

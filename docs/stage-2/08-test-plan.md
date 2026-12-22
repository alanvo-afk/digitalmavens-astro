# Test plan

## Functional

- Home, services, work, blog, article, project, review, contact, legal, search, 404
- Header, footer, CTAs, Chat to the Chief link
- Keystatic create and edit for each collection

## Browsers and devices

Latest Chrome, Safari, Firefox, and Edge. Desktop and a current mobile viewport.

## Accessibility

- axe or Pa11y on key templates
- Keyboard only pass of header, form, and consent banner
- Form labels and error messages
- WCAG 2.2 AA target

## SEO parity

- Before and after crawl diff
- Titles, descriptions, canonicals, H1s
- Sitemap and robots.txt
- JSON-LD for Organization, LocalBusiness, Article, BreadcrumbList
- RSS
- No unexpected `noindex`

## Performance

- Lighthouse 90+ on Performance, Accessibility, Best Practices, SEO
- Core Web Vitals passing
- Image dimensions present

## Security

- HTTPS and HSTS
- CSP, Referrer-Policy, Permissions-Policy
- No secrets in the repo
- Dependency audit

## Forms

- Empty submit, invalid email, Turnstile fail, success path
- HubSpot receives the enquiry
- Collection notice visible

## Redirects

- Every retired URL returns 301 to the agreed target
- No chains longer than one hop
- CI fails if a mapped URL 404s

## UAT sign-off

- Content owner accepts templates and migrated priority pages
- PM accepts launch checklist
- No open critical or high defects

## Defect triage

| Severity | Response |
| --- | --- |
| Critical | Blocks launch |
| High | Fix before launch unless PM accepts a workaround |
| Medium | Fix in hypercare if needed |
| Low | Backlog |

# Agent instructions

This is the Digital Mavens Astro site. Follow these rules on every change.

## Product constraints

- Australian English in user-facing copy
- Preserve URLs and trailing slashes: `/{slug}/`, `/project/{slug}/`, `/review/{slug}/`
- Design refresh is in progress. Current Figma is reference only
- Non-developer editors use Keystatic. Git Markdown remains the source of truth
- Public pages stay prerendered
- Do not rebuild `/ai-demo/*` or `mavensai.com.au` unless asked
- Do not change DNS or create paid integrations without credentials

## Local development

- Use Node 24 and pnpm
- `pnpm dev` uses the Node adapter so Keystatic can write real files
- Production builds use the Node adapter in standalone mode for xCloud
- Never commit `.env`, `.dev.vars`, or secrets

## Editing rules

- Reuse existing components and tokens in `src/styles/global.css`
- Keep one H1 per page
- Update title, description, canonical, and Open Graph through `Seo.astro`
- Content belongs in `src/content/` collections
- Redirect changes require developer review and an update to `redirects/map.json` plus `public/_redirects`
- Forms, Turnstile, HubSpot, tracking, consent, CI, and hosting config require developer review

## Checks

Run `pnpm lint`, `pnpm check`, `pnpm test`, and `pnpm build` before proposing a merge.

## Related files

- `CLAUDE.md`
- `.cursor/rules/`
- `docs/stage-2/10-ai-editing-policy.md`

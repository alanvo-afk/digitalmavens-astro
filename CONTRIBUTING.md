# Contributing

This repository uses Conventional Commits, pull requests, and at least one approval.

## Setup

1. Use Node 24 and pnpm.
2. Run `pnpm install`.
3. Copy `.env.example` to `.env`.
4. Run `pnpm dev` and confirm `/keystatic` loads.

A new team member should be able to complete this in under 30 minutes.

## Branching

- `main` is the integration branch
- Use short-lived branches such as `feat/contact-form` or `fix/canonical-slash`
- Do not force-push `main`

## Commits

Use Conventional Commits:

- `feat: add review template`
- `fix: preserve trailing slash on canonical URLs`
- `docs: update cutover runbook`
- `chore: bump astro`

## Pull requests

1. Keep the change focused
2. Fill in the pull request template, including whether AI assisted
3. Wait for CI
4. Request review from the technical lead for code, redirects, forms, tracking, or CI
5. Content-only copy changes can be approved by the content owner

## Content edits

Editors should use Keystatic. Developers and AI tools may edit the same Markdown files. Do not edit `dist/` or `.astro/`.

## Checks before review

```sh
pnpm lint
pnpm check
pnpm test
pnpm build
```

## Secrets

Never commit `.env`, `.dev.vars`, API keys, or webhook URLs.

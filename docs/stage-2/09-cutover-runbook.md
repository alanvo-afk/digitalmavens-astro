# Cutover runbook

## Before launch

1. Freeze WordPress content on the agreed date
2. Reduce DNS TTL 48 hours before cutover
3. Confirm staging smoke tests, redirects, forms, and sitemap
4. Export a final WordPress backup
5. Confirm Slack alerts and rollback owner

## Go / no-go

- UAT signed off
- No critical or high defects
- Redirect tests pass
- HubSpot test enquiry received
- Consent banner working
- MX, SPF, DKIM, DMARC unchanged
- Rollback rehearsed

## DNS switch

1. Point the website hostname to the xCloud Node origin
2. Keep Cloudflare as DNS, and as CDN only if that is still wanted
3. Do not change mail records
4. Confirm apex and www
5. Confirm SSL
6. Submit the new sitemap in Search Console
7. Run post-deploy smoke tests: status codes, key pages, redirects, sitemap

## Email check

Verify:

- MX still Google Workspace
- SPF includes `_spf.google.com`
- DKIM `google._domainkey`
- DMARC present

## `/ai-demo/*`

Choose one before cutover:

- Keep WordPress serving `/ai-demo/*`, or
- 301 those URLs to an agreed page

## Rollback

Redeploy the previous xCloud Git commit. Target: under 5 minutes. If DNS was changed, restore the previous web records only.

## Hypercare

For 7 days, check daily:

- 404s
- Search Console coverage
- Rankings and landing-page traffic against the 90-day baseline
- Form submissions
- Core Web Vitals

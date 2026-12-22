const token = process.env.XCLOUD_API_TOKEN;
const siteUuid = process.env.XCLOUD_SITE_UUID;
const apiBase = process.env.XCLOUD_API_BASE ?? 'https://app.xcloud.host/api/v1';

if (!token || !siteUuid) {
  console.log(
    'xCloud staging deploy skipped until XCLOUD_API_TOKEN and XCLOUD_SITE_UUID are set.',
  );
  process.exit(0);
}

const response = await fetch(`${apiBase}/sites/${siteUuid}/git/deploy`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  },
});

const body = await response.text();
if (response.status !== 202 && !response.ok) {
  console.error(`xCloud deploy failed (${response.status}): ${body}`);
  process.exit(1);
}

console.log(`xCloud deploy accepted (${response.status}).`);

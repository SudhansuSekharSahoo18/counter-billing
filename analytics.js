// Counts visits to the website with Cloudflare Web Analytics, which uses no cookies (see privacy.html).
// The token is from the site's snippet in Cloudflare (Web Analytics, Manage site). It isn't a secret: every visitor's
// browser gets it. Without one, or away from the published site (a preview, the tests), nothing is loaded.
const ANALYTICS_TOKEN = 'cc11d5164edd457fb810ca223ac34c47';

if (ANALYTICS_TOKEN && /^(www\.)?counterbilling\.com$/.test(location.hostname)) {
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({ token: ANALYTICS_TOKEN });
  document.body.append(beacon);
}

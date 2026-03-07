#!/usr/bin/env node

'use strict';

const https = require('https');
const http  = require('http');

// ─── Tracker Signatures ───────────────────────────────────────────────────────

const TRACKERS = [
  { name: 'Google Tag Manager',   pattern: /gtm\.js|googletagmanager\.com/i,              vendor: 'Google' },
  { name: 'Google Analytics',     pattern: /analytics\.js|ga\.js|gtag\/js/i,              vendor: 'Google' },
  { name: 'Google Fonts',         pattern: /fonts\.googleapis\.com|fonts\.gstatic\.com/i, vendor: 'Google' },
  { name: 'Google APIs',          pattern: /apis\.google\.com/i,                           vendor: 'Google' },
  { name: 'Facebook Pixel',       pattern: /connect\.facebook\.net|fbevents\.js/i,         vendor: 'Meta' },
  { name: 'Hotjar',               pattern: /hotjar\.com|hjid|hjsv/i,                      vendor: 'Hotjar' },
  { name: 'Intercom',             pattern: /intercom\.io|intercomSettings/i,               vendor: 'Intercom' },
  { name: 'Drift',                pattern: /drift\.com|driftt\.com/i,                      vendor: 'Drift' },
  { name: 'Crisp',                pattern: /crisp\.chat|CRISP_WEBSITE_ID/i,                vendor: 'Crisp' },
  { name: 'TikTok Pixel',         pattern: /analytics\.tiktok\.com/i,                     vendor: 'TikTok' },
  { name: 'Twitter/X Pixel',      pattern: /static\.ads-twitter\.com/i,                   vendor: 'Twitter/X' },
  { name: 'LinkedIn Insight',     pattern: /snap\.licdn\.com|linkedin\.com\/px/i,         vendor: 'LinkedIn' },
  { name: 'Segment',              pattern: /cdn\.segment\.com|analytics\.segment\.io/i,   vendor: 'Segment' },
  { name: 'Mixpanel',             pattern: /mixpanel\.com/i,                               vendor: 'Mixpanel' },
  { name: 'Amplitude',            pattern: /amplitude\.com\/libs/i,                        vendor: 'Amplitude' },
  { name: 'Heap',                 pattern: /heapanalytics\.com/i,                          vendor: 'Heap' },
  { name: 'Optimizely',           pattern: /optimizely\.com/i,                             vendor: 'Optimizely' },
  { name: 'Cloudflare Insights',  pattern: /static\.cloudflareinsights\.com/i,             vendor: 'Cloudflare' },
  { name: 'Sentry',               pattern: /browser\.sentry-cdn\.com/i,                   vendor: 'Sentry' },
  { name: 'Zendesk',              pattern: /static\.zdassets\.com/i,                       vendor: 'Zendesk' },
];

// ─── Cookie Category Guesses ──────────────────────────────────────────────────

const COOKIE_CATEGORIES = [
  { category: 'advertising', pattern: /^(fbp|fbc|_fbp|_fbc|gads|IDE|DSID|NID|__gads|__gpi|_gcl_|anj|uuid2|fr|datr|sb|c_user|xs|_tt_|ttcsid)/i },
  { category: 'analytics',   pattern: /^(_ga|_gid|_gat|_gac|_utm|__utm|_hjid|_hjfp|_hjSession|mp_|ajs_|amp_|mixpanel|heap|HEAP)/i },
  { category: 'session',     pattern: /^(session|sess|PHPSESSID|JSESSIONID|laravel_session|csrf|_csrf|XSRF|connect\.sid|rack\.session|next-auth)/i },
  { category: 'functional',  pattern: /^(theme|locale|lang|currency|timezone|prefs|remember_me|remember_token|dark_mode|cookieconsent|CookieConsent|gdpr|__cf_bm|cf_clearance)/i },
];

function guessCookieCategory(name) {
  for (const { category, pattern } of COOKIE_CATEGORIES) {
    if (pattern.test(name)) return category;
  }
  return 'unknown';
}

// ─── Cookie Parser ────────────────────────────────────────────────────────────

function parseSetCookie(header) {
  const parts = header.split(';').map(function(p) { return p.trim(); });
  const nameValue = parts[0];
  const attrs     = parts.slice(1);
  const eqIdx     = nameValue.indexOf('=');
  const name      = eqIdx >= 0 ? nameValue.slice(0, eqIdx).trim() : nameValue.trim();
  const value     = eqIdx >= 0 ? nameValue.slice(eqIdx + 1).trim() : '';

  const cookie = {
    name:        name,
    valueLength: value.length,
    domain:      null,
    path:        '/',
    expires:     null,
    maxAge:      null,
    httpOnly:    false,
    secure:      false,
    sameSite:    null,
    category:    guessCookieCategory(name),
  };

  attrs.forEach(function(attr) {
    const lower = attr.toLowerCase();
    if (lower === 'httponly') { cookie.httpOnly = true; return; }
    if (lower === 'secure')   { cookie.secure   = true; return; }
    const eqI = attr.indexOf('=');
    if (eqI < 0) return;
    const k = attr.slice(0, eqI).trim().toLowerCase();
    const v = attr.slice(eqI + 1).trim();
    if (k === 'domain')   { cookie.domain   = v;           return; }
    if (k === 'path')     { cookie.path     = v;           return; }
    if (k === 'samesite') { cookie.sameSite = v;           return; }
    if (k === 'max-age')  { cookie.maxAge   = parseInt(v, 10); return; }
    if (k === 'expires')  { cookie.expires  = v;           return; }
  });

  return cookie;
}

function formatExpiry(cookie) {
  if (cookie.maxAge !== null) {
    const s = cookie.maxAge;
    if (s <= 0)          return 'expired';
    if (s < 3600)        return Math.round(s / 60) + ' minutes';
    if (s < 86400)       return Math.round(s / 3600) + ' hours';
    if (s < 86400 * 365) return Math.round(s / 86400) + ' days';
    return Math.round(s / 86400 / 365) + ' years';
  }
  if (cookie.expires) {
    const d = new Date(cookie.expires);
    if (isNaN(d.getTime())) return cookie.expires;
    const days = Math.round((d - Date.now()) / 86400000);
    if (days <= 0)  return 'expired';
    if (days < 365) return days + ' days';
    return Math.round(days / 365) + ' years';
  }
  return 'session';
}

// ─── Script Scanner ───────────────────────────────────────────────────────────

function extractExternalSrcs(html, pageHost) {
  const srcs = [];
  const re   = /<script[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const src = m[1];
    try {
      const base   = 'https://' + pageHost;
      const parsed = src.startsWith('//') ? new URL('https:' + src) : new URL(src, base);
      if (parsed.hostname !== pageHost && !parsed.hostname.endsWith('.' + pageHost)) {
        srcs.push(parsed.href);
      }
    } catch (_) { /* unparseable — skip */ }
  }
  return srcs;
}

function detectTrackers(externalSrcs, html) {
  const haystack = externalSrcs.join('\n') + '\n' + html;
  const detected = [];
  const seen     = new Set();
  TRACKERS.forEach(function(t) {
    if (!seen.has(t.name) && t.pattern.test(haystack)) {
      detected.push(t);
      seen.add(t.name);
    }
  });
  return detected;
}

// ─── Scoring ──────────────────────────────────────────────────────────────────

function scorePrivacy(cookies, trackers) {
  let score = 100;
  cookies.forEach(function(c) {
    if (c.category === 'advertising') score -= 12;
    else if (c.category === 'analytics') score -= 5;
    if (!c.httpOnly) score -= 2;
    if (!c.secure)   score -= 2;
    if (!c.sameSite) score -= 3;
  });
  trackers.forEach(function(t) {
    if (['Meta', 'TikTok', 'Twitter/X'].includes(t.vendor)) score -= 10;
    else if (t.vendor === 'Google') score -= 6;
    else score -= 5;
  });
  return Math.max(0, Math.min(100, score));
}

function verdict(score) {
  if (score >= 90) return 'Clean as a whistle. Your data thanks you.';
  if (score >= 70) return 'Mostly harmless. A few crumbs here and there.';
  if (score >= 50) return "Moderate tracking. You're being watched, fam.";
  if (score >= 30) return 'Cookie Monster would be proud. GDPR officer? Not so much.';
  if (score >= 15) return 'Peak surveillance capitalism. Your data is basically public.';
  return "Absolute data catastrophe. Run. Don't walk.";
}

// ─── HTTP Fetch ───────────────────────────────────────────────────────────────

function fetchUrl(targetUrl, redirects) {
  redirects = redirects || 0;
  return new Promise(function(resolve, reject) {
    if (redirects > 5) return reject(new Error('Too many redirects'));

    let parsed;
    try { parsed = new URL(targetUrl); } catch (e) { return reject(new Error('Invalid URL: ' + targetUrl)); }

    const isHttps = parsed.protocol === 'https:';
    const lib     = isHttps ? https : http;
    const port    = parsed.port ? parseInt(parsed.port, 10) : (isHttps ? 443 : 80);

    const options = {
      hostname:           parsed.hostname,
      port:               port,
      path:               (parsed.pathname || '/') + (parsed.search || ''),
      method:             'GET',
      rejectUnauthorized: false,
      headers: {
        'User-Agent':      'Mozilla/5.0 (compatible; cookie-monster/1.0; +https://github.com/NickCirv/cookie-monster)',
        'Accept':          'text/html,application/xhtml+xml,*/*',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    };

    const req = lib.request(options, function(res) {
      const loc = res.headers.location;
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && loc) {
        const next = loc.startsWith('http') ? loc : parsed.protocol + '//' + parsed.hostname + loc;
        res.resume();
        return resolve(fetchUrl(next, redirects + 1));
      }
      const chunks = [];
      res.on('data',  function(c) { chunks.push(c); });
      res.on('end',   function()  { resolve({ statusCode: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8'), finalUrl: targetUrl }); });
      res.on('error', reject);
    });

    req.on('error', reject);
    req.setTimeout(15000, function() { req.destroy(); reject(new Error('Request timed out after 15s')); });
    req.end();
  });
}

// ─── Render ───────────────────────────────────────────────────────────────────

const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  red:    '\x1b[31m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  white:  '\x1b[37m',
  orange: '\x1b[38;5;214m',
};

function bar(score, width) {
  width = width || 20;
  const filled = Math.round((score / 100) * width);
  const empty  = width - filled;
  const color  = score >= 70 ? C.green : score >= 40 ? C.yellow : C.red;
  return color + '\u2588'.repeat(filled) + C.dim + '\u2591'.repeat(empty) + C.reset;
}

function categoryColor(cat) {
  if (cat === 'advertising') return C.red;
  if (cat === 'analytics')   return C.yellow;
  if (cat === 'session')     return C.green;
  if (cat === 'functional')  return C.cyan;
  return C.dim;
}

function cookieFlags(c) {
  const issues = [];
  const goods  = [];
  if (!c.sameSite) issues.push('no SameSite');
  if (!c.httpOnly) issues.push('no HttpOnly');
  if (!c.secure)   issues.push('no Secure');
  if (c.sameSite)  goods.push('SameSite=' + c.sameSite);
  if (c.httpOnly)  goods.push('HttpOnly');
  if (c.secure)    goods.push('Secure');
  const warn = issues.length ? C.yellow + '\u26a0  ' + issues.join(', ') + C.reset : '';
  const ok   = goods.length  ? C.green  + '\u2713' + C.reset : '';
  return [ok, warn].filter(Boolean).join(' ');
}

function render(result) {
  const finalUrl  = result.finalUrl;
  const cookies   = result.cookies;
  const trackers  = result.trackers;
  const score     = result.score;
  const pageHost  = new URL(finalUrl).hostname;
  const vendors   = Array.from(new Set(trackers.map(function(t) { return t.vendor; })));
  const lines     = [];

  lines.push('');
  lines.push(C.orange + C.bold + '\uD83C\uDF6A COOKIE MONSTER' + C.reset);
  lines.push(C.dim + '\u2501'.repeat(40) + C.reset);
  lines.push('');
  lines.push(C.bold + 'URL:  ' + C.reset + C.cyan + finalUrl + C.reset);
  lines.push(C.dim  + 'Host: ' + pageHost + C.reset);
  lines.push('');

  lines.push(C.bold + 'Cookies Found: ' + cookies.length + C.reset);
  if (cookies.length === 0) {
    lines.push(C.dim + '  (none detected in Set-Cookie headers)' + C.reset);
  } else {
    cookies.forEach(function(c) {
      const cat   = categoryColor(c.category) + c.category.padEnd(11) + C.reset;
      const exp   = C.dim + ('expires: ' + formatExpiry(c)).padEnd(24) + C.reset;
      const flags = cookieFlags(c);
      const name  = C.white + c.name.slice(0, 20).padEnd(20) + C.reset;
      lines.push('  \uD83C\uDF6A ' + name + ' ' + cat + ' ' + exp + ' ' + flags);
    });
  }
  lines.push('');

  lines.push(C.bold + 'Third-Party Scripts: ' + trackers.length + C.reset);
  if (trackers.length === 0) {
    lines.push(C.dim + '  (no known trackers detected)' + C.reset);
  } else {
    trackers.forEach(function(t) {
      lines.push('  \uD83D\uDCE1 ' + C.white + t.name + C.reset + ' ' + C.dim + '(' + t.vendor + ')' + C.reset);
    });
  }
  lines.push('');

  lines.push(C.bold + 'Privacy Score: ' + C.reset + bar(score) + ' ' + String(score).padStart(3) + '/100');
  lines.push(C.dim  + 'Verdict: ' + C.reset + '"' + verdict(score) + '"');
  lines.push('');

  if (vendors.length) {
    lines.push(C.bold + 'Data shared with: ' + C.reset + C.red + vendors.join(', ') + C.reset);
  } else {
    lines.push(C.green + C.bold + 'Data shared with: nobody detected' + C.reset);
  }

  lines.push('');
  lines.push(C.dim + '\u2500'.repeat(40) + C.reset);
  lines.push(C.dim + '  Need a GDPR compliance plugin? \u2192 cirvgreen.com/plugins/cirv-comply' + C.reset);
  lines.push(C.dim + '  More tools \u2192 github.com/NickCirv' + C.reset);
  lines.push('');

  return lines.join('\n');
}

// ─── Main ─────────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  let targetUrl = args[0];

  if (!targetUrl || targetUrl === '--help' || targetUrl === '-h') {
    console.log([
      '',
      C.orange + C.bold + '\uD83C\uDF6A cookie-monster' + C.reset,
      C.dim    + 'Scan any website for cookies, trackers & GDPR issues. Zero deps.' + C.reset,
      '',
      C.bold + 'Usage:   ' + C.reset + 'cookie-monster <url>',
      C.bold + 'Example: ' + C.reset + 'cookie-monster https://nytimes.com',
      '',
    ].join('\n'));
    process.exit(0);
  }

  if (!/^https?:\/\//i.test(targetUrl)) targetUrl = 'https://' + targetUrl;

  process.stdout.write(C.dim + '\nScanning ' + targetUrl + ' ...' + C.reset + '\n');

  fetchUrl(targetUrl).then(function(response) {
    const rawCookies = response.headers['set-cookie'] || [];
    const cookies    = rawCookies.map(parseSetCookie);
    const pageHost   = new URL(response.finalUrl).hostname;
    const extSrcs    = extractExternalSrcs(response.body, pageHost);
    const trackers   = detectTrackers(extSrcs, response.body);
    const score      = scorePrivacy(cookies, trackers);

    console.log(render({ finalUrl: response.finalUrl, cookies: cookies, trackers: trackers, score: score }));
  }).catch(function(err) {
    console.error(C.red + '\nFetch failed: ' + err.message + C.reset);
    process.exit(1);
  });
}

main();

<div align="center">

# cookie-monster

**Scan any website for cookies, trackers, and GDPR issues — zero dependencies**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?labelColor=0B0A09)](https://opensource.org/licenses/MIT)
[![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen.svg?labelColor=0B0A09)](package.json)
[![Node.js](https://img.shields.io/badge/node-%3E%3D14-blue.svg?labelColor=0B0A09)](https://nodejs.org)

</div>

## Install

```bash
npx github:NickCirv/cookie-monster https://example.com
```

Or clone and run directly:

```bash
git clone https://github.com/NickCirv/cookie-monster
node cookie-monster/index.js https://example.com
```

## Usage

```bash
npx github:NickCirv/cookie-monster https://nytimes.com
npx github:NickCirv/cookie-monster bbc.co.uk        # https:// auto-added
```

## What it does

Fetches a URL (following up to 5 redirects), reads `Set-Cookie` response headers, and scans the HTML for 20+ third-party tracker signatures. Outputs a colour-coded privacy score (0–100) with per-cookie security flag analysis (HttpOnly, Secure, SameSite) and a list of detected vendors (Google, Meta, TikTok, etc.).

Runs entirely in Node.js built-ins — no npm install, no network calls beyond the target URL.

## Example output

```
🍪 COOKIE MONSTER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

URL:  https://example.com

Cookies Found: 3
  🍪 _ga                 analytics    expires: 2 years     ⚠  no SameSite
  🍪 session_id          session      expires: session      ✓ HttpOnly Secure
  🍪 fbp                 advertising  expires: 90 days      ⚠  no HttpOnly

Third-Party Scripts: 2
  📡 Google Tag Manager (Google)
  📡 Facebook Pixel (Meta)

Privacy Score: ████████░░░░░░░░░░░░  42/100
Verdict: "Moderate tracking. You're being watched, fam."

Data shared with: Google, Meta
```

---
<sub>Zero dependencies · Node ≥14 · MIT · by <a href="https://github.com/NickCirv">NickCirv</a></sub>

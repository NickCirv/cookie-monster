![Banner](banner.svg)

```
 ██████╗ ██████╗  ██████╗ ██╗  ██╗██╗███████╗    ███╗   ███╗ ██████╗ ███╗   ██╗███████╗████████╗███████╗██████╗
██╔════╝██╔═══██╗██╔═══██╗██║ ██╔╝██║██╔════╝    ████╗ ████║██╔═══██╗████╗  ██║██╔════╝╚══██╔══╝██╔════╝██╔══██╗
██║     ██║   ██║██║   ██║█████╔╝ ██║█████╗      ██╔████╔██║██║   ██║██╔██╗ ██║███████╗   ██║   █████╗  ██████╔╝
██║     ██║   ██║██║   ██║██╔═██╗ ██║██╔══╝      ██║╚██╔╝██║██║   ██║██║╚██╗██║╚════██║   ██║   ██╔══╝  ██╔══██╗
╚██████╗╚██████╔╝╚██████╔╝██║  ██╗██║███████╗    ██║ ╚═╝ ██║╚██████╔╝██║ ╚████║███████║   ██║   ███████╗██║  ██║
 ╚═════╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝╚══════╝    ╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚══════╝   ╚═╝   ╚══════╝╚═╝  ╚═╝
```

> Scan any website for cookies, trackers, and GDPR violations. Zero dependencies. Single file. Pure Node.js.

## Install

```bash
npm install -g cookie-monster
```

Or run without installing:

```bash
npx cookie-monster https://example.com
```

Or clone and run directly:

```bash
git clone https://github.com/NickCirv/cookie-monster
cd cookie-monster
node index.js https://example.com
```

## Usage

```bash
cookie-monster <url>

# Examples

[![npm version](https://img.shields.io/npm/v/cookie-monster.svg)](https://www.npmjs.com/package/cookie-monster)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D14-brightgreen.svg)](https://nodejs.org)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-blue.svg)](https://www.npmjs.com/package/cookie-monster)
cookie-monster https://nytimes.com
cookie-monster bbc.co.uk          # https:// auto-added
cookie-monster https://stripe.com
```

## Example Output

```
🍪 COOKIE MONSTER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

URL: https://example.com

Cookies Found: 7
  🍪 _ga                 analytics    expires: 2 years     ⚠  no SameSite
  🍪 _gid                analytics    expires: 24 hours    ✓ SameSite=Lax
  🍪 session_id          session      expires: session      ✓ HttpOnly Secure
  🍪 fbp                 advertising  expires: 90 days      ⚠  no HttpOnly, no Secure

Third-Party Scripts: 4
  📡 Google Tag Manager (Google)
  📡 Facebook Pixel (Meta)
  📡 Hotjar (Hotjar)
  📡 Google Fonts (Google)

Privacy Score: ██████░░░░░░░░░░░░░░  35/100
Verdict: "Cookie Monster would be proud. GDPR officer? Not so much."

Data shared with: Google, Meta, Hotjar

────────────────────────────────────────
  Need a GDPR compliance plugin? → cirvgreen.com/plugins/cirv-comply
  More tools → github.com/NickCirv
```

## What it detects

### Cookies (from Set-Cookie headers)
- Name, value length, domain, path, expiry
- Security flags: HttpOnly, Secure, SameSite
- Category: `session` | `analytics` | `advertising` | `functional` | `unknown`

### Third-party scripts (from HTML)
| Tracker | Vendor |
|---------|--------|
| Google Tag Manager | Google |
| Google Analytics | Google |
| Facebook Pixel | Meta |
| Hotjar | Hotjar |
| Intercom | Intercom |
| Drift | Drift |
| Crisp | Crisp |
| TikTok Pixel | TikTok |
| Twitter/X Pixel | Twitter/X |
| LinkedIn Insight | LinkedIn |
| Segment | Segment |
| Mixpanel | Mixpanel |
| Amplitude | Amplitude |
| Heap | Heap |
| Optimizely | Optimizely |
| + more... | |

### Privacy Score
Starts at 100. Penalties applied per:
- Advertising cookie: -12
- Analytics cookie: -5
- Missing HttpOnly/Secure/SameSite flags: -2 to -3 each
- Tracker vendor (Meta/TikTok/Twitter): -10
- Google trackers: -6
- Other trackers: -5

## Technical

- Zero dependencies — pure Node.js `https`/`http`/`url`
- Follows redirects (up to 5 hops)
- 15s request timeout with AbortController
- Single `index.js` file, ~250 lines
- Works with Node.js 14+

## You might also like

**Cirv Comply** — WordPress GDPR compliance plugin with cookie consent banners, policy generator, and audit logs.

→ [cirvgreen.com/plugins/cirv-comply](https://cirvgreen.com/plugins/cirv-comply)

More open source tools: [github.com/NickCirv](https://github.com/NickCirv)

## License

MIT

## Contributing

PRs welcome! If you have a funny idea or improvement:

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing-idea`)
3. Commit your changes
4. Push to the branch (`git push origin feature/amazing-idea`)
5. Open a Pull Request

Found a bug? [Open an issue](https://github.com/NickCirv/cookie-monster/issues).

---

If this made you mass-exhale through your nose, mass-hit that star button.

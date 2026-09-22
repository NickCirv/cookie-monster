# cookie-monster — implementation reference

Source revision: `7fc1b214a4a876ab5295da2297382cf7e1b8e2f8`. This reference records source declarations; it is not a transcript of a successful run.

## Entrypoint and runtime

[package.json](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/package.json) declares `index.js`. Node.js `>=20` and npm.

Executable mapping: `cookie-monster` → `./index.js`.

## Supported workflow

Set-Cookie parsing; third-party source detection; tracker-name matching; cookie-flag summary.

It does not execute JavaScript or exercise a consent interface, so runtime trackers can be missed. Scores and labels do not establish GDPR compliance or violations.

## Usage

Run `node index.js https://example.com` with the URL you intend to inspect. Missing schemes are prefixed with `https://`. The report groups observed response cookies, their flags and matched tracker signatures, then computes a rule-based score. `--help` / `-h` prints usage. There is no browser interaction, cookie-jar session or consent-click simulation.

## Package scripts

| Script | Exact command |
| --- | --- |
| `start` | `node index.js` |
| `test` | `node --test` |

## Implementation sources

[index.js](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/index.js).

## Verification boundary

No repository code, tests, network operation, hook installer or migration was executed for this review. Source inspection supports the documented interface; runtime correctness and external-service compatibility remain unverified.

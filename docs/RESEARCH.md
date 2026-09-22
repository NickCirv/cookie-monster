# cookie-monster — documentation research

Reviewed 21 September 2026. Public GitHub source only.

## Revision and scope

- Commit: [`7fc1b214a4a876ab5295da2297382cf7e1b8e2f8`](https://github.com/NickCirv/cookie-monster/commit/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8).
- Tree: `55bbad00f30a9d9bd9ea288d0e4e33b724ab62b9`; truncated: `false`.
- Capture: 6 of 6 eligible text files; all eligible text files.
- Method: package and entrypoint inspection, implementation-interface review, targeted behavior/limitation inspection, and test-source review. This is not an exhaustive correctness or security audit.
- Commands run against repository code: **none**. External services, deployment and npm publication were not verified.

## Claim and evidence map

| Documentation claim | Pinned evidence | Assessment |
| --- | --- | --- |
| Runtime, executable and development commands | [package.json](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/package.json) | Source declaration inspected; runtime unverified |
| Fetches a page and summarizes response cookies and known tracker signatures. | [index.js](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/index.js) | Implementation interfaces inspected; behavior not executed |
| Set-Cookie parsing; third-party source detection; tracker-name matching; cookie-flag summary. | [index.js](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/index.js) | Source-backed scope, not a test result |
| It does not execute JavaScript or exercise a consent interface, so runtime trackers can be missed. Scores and labels do not establish GDPR compliance or violations. | [index.js](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/index.js) | Material limits documented; service compatibility remains open |
| Existing checks | [test/smoke.test.js](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/test/smoke.test.js) | Test source read; no passing-run claim |

## Documentation inventory and disposition

| Existing document | Decision |
| --- | --- |
| [README.md](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/README.md) | Rewritten with source-specific purpose, direct checkout setup, limitations and verification status. Old section fragments retained where practical. |

Added `docs/REFERENCE.md` for the observed implementation and command surface, and this research record. Protected license and attribution files remain in their original locations without edits. No source or product UI was changed.

## Quality dimensions

| Dimension | Status | Evidence / next step |
| --- | --- | --- |
| Pinned provenance | Verified | Captured commit, tree and per-file hashes recorded below |
| Interface documentation | Partially verified | Source inspection only; run clean-checkout quickstart |
| Runtime behavior | Unverified | No repository execution in this review |
| Test results | Unverified | Existing tests were not run |
| Deployment / package availability | Unverified | No remote publish or live-service check |
| Visual / link checks | Unverified | Portfolio renderer and independent QA are separate from this authoring step |

## Unresolved issues

It does not execute JavaScript or exercise a consent interface, so runtime trackers can be missed. Scores and labels do not establish GDPR compliance or violations.

## Captured source inventory

This lists captured provenance, not a claim that every line received a full audit. Binary/generated/excluded files are outside the eligible text capture.

| File | SHA-256 | Bytes |
| --- | --- | --- |
| [LICENSE](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/LICENSE) | `8edf13ba2a2e443fa49e42493414f6952a4a14b6c407983a7c95162ab37f6265` | 1065 |
| [README.md](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/README.md) | `c04ca0b5d856e5b2a3ea3b88fabfd86ea19986325f66f1ca1475028c82d2438f` | 2108 |
| [package.json](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/package.json) | `e155773c9775182c3b421ced9bd662c9ad39671fedf7eac272ef7be1dfc6a43f` | 482 |
| [.github/workflows/ci.yml](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/.github/workflows/ci.yml) | `e818f4e6bd805f798665dbbf04964d02f12fc59dd7f18903ad63d26d374ae3f0` | 380 |
| [index.js](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/index.js) | `03dc088eed32c5c9a396038ad82122612bad417d59cc308adaa86aeedc49cc5d` | 15644 |
| [test/smoke.test.js](https://github.com/NickCirv/cookie-monster/blob/7fc1b214a4a876ab5295da2297382cf7e1b8e2f8/test/smoke.test.js) | `b714082148750b100e8b2673d6e1f8972865784746ddf9f9cae74762e67707f2` | 248 |

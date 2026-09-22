![Nicholas Ashkar — cookie-monster](assets/nicholas-ashkar/banner.png)

# cookie-monster

Fetches a page and summarizes response cookies and known tracker signatures.



<a id="usage"></a>

<a id="example-output"></a>

## What it does

- Set-Cookie parsing.
- Third-party source detection.
- Tracker-name matching.
- Cookie-flag summary.


<a id="install"></a>

## Quickstart

Prerequisites: Node.js `>=20` and npm. The checkout below pins the source used for this documentation.

```sh
git clone https://github.com/NickCirv/cookie-monster.git
cd cookie-monster
git checkout 7fc1b214a4a876ab5295da2297382cf7e1b8e2f8
node index.js http://localhost:3000
```

**Expected behavior (illustrative, not captured):** Against a running local site, prints observed cookies, tracker matches and a heuristic score.

Examples are source-inspected, **not runtime-tested**. See the research record for verification gaps.

## Boundaries and data

It does not execute JavaScript or exercise a consent interface, so runtime trackers can be missed. Scores and labels do not establish GDPR compliance or violations.

## Development

The manifest defines `npm test` as:

```sh
node --test
```

The captured suite is a smoke check, not end-to-end behavior coverage. Examples include “entry is valid JavaScript”. Tests were not run for this documentation revision.

See [implementation and command reference](docs/REFERENCE.md) for the package scripts and inspected interfaces, and [research record](docs/RESEARCH.md) for the pinned source, document decisions and unresolved checks.

## License and contact

See [LICENSE](LICENSE) for the original terms and attribution. Legal text is unchanged.

[Nicholas Ashkar](https://nicholashkar.com/) · [Discuss a project](https://nicholashkar.com/#oxblood-contact)

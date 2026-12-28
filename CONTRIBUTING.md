# Developing Scientific Studio

Use Python 3.12–3.14 and Node 22. Run `make editable` then edit `frontend/src`. Run `make frontend`, `make check`, `make docs` and `make build`. Include the generated browser module in the wheel. The Python version is authoritative. Use martinpdes-maintenance to update release metadata.

OptiFEM Studio bundles the typed source so tree shaking and a single Three.js instance are preserved. MomentRT Studio uses a standalone build. Refresh each consumer using its frontend sync script, then run its browser tests. Keep solver conventions and application state in the consuming app.

## Checking shared controls

Run `make components` and open `build/components.html` to try changes offline.
After `make frontend`, run `node frontend/sync-shared.mjs --refresh` and
`make frontend` in each consuming checkout. Review the updated hashes and
generated assets together. Run each application's `make browser` suite.

With both projects installed from adjacent checkouts and Playwright Chromium
available, run `make interfaces` here. Inspect the screenshots under
`build/interfaces` alongside the interaction and layout assertions.

Run `make duplicates` to scan adjacent application sources for pasted blocks
of 170 or more non-whitespace characters. This also runs before `make interfaces`.
The scan compares JavaScript and TypeScript together and CSS separately.
It excludes vendored libraries and generated example data. Review matches
before extracting shared behavior. Shorter fragments and equivalent code
written in different ways require manual review.

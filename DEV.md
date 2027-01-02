# Working on Human Scale

The product rules (quality, materials, sizes, poses, when to push) are in `CLAUDE.md`: read it first.

The site is one file, `index.html`, built from the parts in `src/`; the product pictures in `thumbs/` load as they come into view.

- `src/p1.html`: the page (markup and CSS). `src/p2*.js`–`p8.js`: the script, joined in order.
  p2 people and presets · p3 scene and product models · p3b the body and hands · p3c product details and grips ·
  p4 checks · p5 views and labels · p6 UI wiring · p7n product shapes as NURBS polysurfaces (3DM, Rhino script) · p7 model export · p8 product preview pictures (generated) ·
  p9u the data-and-limits window, the example scenes (`?ud=1`–`3`) and card keyboard handling ·
  p9 the three-column layout (popups, person picker, view cubes, wire look): it runs last and wraps functions from
  the earlier parts (syncUI, syncViewBtns, drawScene, overlayInsets …) rather than editing them. The old element
  ids are all kept, some in a hidden block at the end of the page, so the earlier parts still find them.
- `tools/build.sh` (Linux/macOS, needs Python 3 and Node) or `tools/build.ps1` (Windows, no Python or Node needed): joins `src/` into `index.html`, keeping its `<head>`.
- `build.sh` also writes `sources.json` (each product's first whole source address from `tools/market-sizes-sources.json`), which the product pane reads for its small source link. `build.ps1` does not: run `build.sh` after changing sources.
  `bash tools/build.sh` · `powershell -NoProfile -File tools\build.ps1`
- `tools/`: build and test scripts, written for a workspace with the parts in `/home/claude/hs` and the
  tests in `/home/claude/work/tests`; change those paths to suit.
  - `build.sh`: joins `src/` into `index.html` (keeping its `<head>`, like `build.ps1`) and checks the syntax; runs from any folder.
  - `mkdbg.py`: a debug build served on 127.0.0.1:8766 for the Playwright tests.
  - `smoke.cjs`: opens every preset, reports errors. `handchk.cjs`: checks hands against products (`key:place:k=v`, `--play`).
  - `rulecheck.cjs`: tries the rules of `CLAUDE.md` on every product (materials, frames, loose or floating parts, body contact, size sources). About 20 minutes in two shards (`SHARD=0/2`, `SHARD=1/2`), or give it product keys. Known leftovers: `rule-baseline.json`.
  - `thumbs.cjs`: re-renders the preview pictures into `thumbs/<key>.webp` and their versions into `src/p8.js` (run after a product's model changes).

- `api/guestbook.js`: the guestbook, a Vercel function on Upstash Redis. It needs the Upstash integration's
  `*_REST_API_URL` / `*_REST_API_TOKEN` and `GUESTBOOK_PASSWORD` (the delete password, never in the repository)
  in the Vercel project's environment variables. Without them the list shows as not ready and notes go to GitHub issues.

After a change: build, smoke test, check the changed products with handchk, commit `index.html`, `src/` and `thumbs/`.

## Keeping keys secret

- Keys, tokens and passwords live only in Vercel → Settings → Environment Variables, read by `api/*.js` on the server. Nothing in `src/` or `index.html` ever holds one: everything there is sent to every visitor.
- `.gitignore` keeps `.env*`, `.vercel/` and key files out of commits.
- `tools/build.sh` runs `tools/secretscan.sh`, which stops the build if anything that looks like a key is in the repository.
- The API answers errors with a bare code (`server`, `not-configured`), never the error itself, so no key or storage address can leak through a response.

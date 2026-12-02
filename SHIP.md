# SHIP.md: NARR0W site v9 (for Ergates)

Approved by Isaiah (t97u, "Keep it like that, beautiful. push it online"). Nothing has been deployed or pushed by the preparer.
Build branch: `v9-next` in `/workspace/narr0w-site-next` (HEAD = the commit titled "v9 ship build…"). Parent = live `main` at `0f25739` (v8), so it is a clean fast-forward.

## How the site deploys
Render **static site** `narr0w-site` (see `render.yaml`: publish path `.`, domains narr0wapp.com + www). It auto-deploys from `main` of `https://github.com/isaiahcoolboy11-rgb/narr0w-site.git`; `origin/main` is currently `0f25739`. Headers: `/assets/*` is `immutable, max-age=1yr`, so **changed assets must get new filenames** (done: `road3-*`, `plate3-*`, `walker3.webp`; og.jpg is referenced as `og.jpg?v=9`).

## Ship it (fast-forward, preferred)
```
cd /workspace/narr0w-site            # live repo, branch main
git status --short                   # must be clean
git fetch /workspace/narr0w-site-next v9-next
git merge --ff-only FETCH_HEAD
git push origin main                 # Render redeploys from main
```
Commit author on these commits is "NARR0W preview <preview@local>"; amend/rebase author if you care (not pushed yet, safe to do).
Then, so the generator matches what is live (see Generator below).

## Exactly what changes in the live repo (vs 0f25739)
New files
- `assets/css/v9.css`, `assets/css/drop9.css`, `assets/js/v9.js`
- `assets/audio/matthew-7-14.m4a`, `assets/audio/matthew-7-14.mp3` (Jesus voice, 6.2s, AI narration)
- `assets/img/road3-{560,1000,1600}.{avif,webp}`, `assets/img/plate3-{560,1000,1600}.{avif,webp}`, `assets/img/walker3.webp` (hero pass 2, moonlit)
- `assets/img/footprint.webp`, `assets/img/follower-1..5.webp`
Replaced
- `assets/img/og.jpg` (new 1200x630; meta now points to `og.jpg?v=9` on every page)
- `index.html`, `drop/index.html`, `drop/drops.json`, `404.html`, `founder/index.html`, `shop/index.html`, `write/index.html` (the last four only change the og/twitter image URL)
- `assets/css/site8.css` (one rule: `.go{text-decoration:none}`), `README.md`, `.gitignore`
Untouched and kept for rollback: `assets/css/v8.css`, `assets/js/v8.js`, `assets/img/road2-*`, `plate-*`, `walker.webp`, `site8.js`, privacy/terms/support.
Home now loads `v9.css` + `v9.js` (not v8). `/drop/` also loads `drop9.css`. No crowd files.

## Exclusions
- `review/` (screenshots, videos; gitignored, ~50 MB) must NOT be copied or committed.
- Do not put `build.py` / `home_v9.py` in the site repo (they would be served publicly).

## Generator (narr0w-site-v2-build)
Replace/add in `/workspace/narr0w-site-v2-build/`:
- `build.py`  <- `/workspace/narr0w-site-next-gen/build.py`  (home_v9 exec, HERO_PAINTING=road3, og ?v=9, new Drop template with sections/orbit)
- `home_v9.py` <- `/workspace/narr0w-site-next-gen/home_v9.py`  (new file; home_v8.py stays for rollback)
Regenerate from the site folder: `cd /workspace/narr0w-site && python3 ../narr0w-site-v2-build/build.py` should leave `git status` clean (output is identical to the committed HTML).
`/workspace/narr0w-site-v2-build/deploy.sh` is stale (v3, tar-swaps narr0w-site-v2); do not use it.

## Post-deploy check (2 min)
Hard-refresh narr0wapp.com on desktop and phone: hero shows the moonlit road; scrolling, he steps and shrinks, prints appear behind him and 5 shadow followers join one by one; Read-along play button plays the clip; Drop shows the orbiting icons. `https://narr0wapp.com/assets/img/og.jpg?v=9` should be the new image (iMessage/Slack previews cache, expect a delay).

## Rollback
Fast: `cd /workspace/narr0w-site && git revert -m1 <merge>` (or, since it is fast-forwarded, `git reset --hard 0f25739 && git push --force-with-lease origin main`, **needs Isaiah's OK**; prefer `git revert 7fa73c3..HEAD`). All v8 assets and v8.css/v8.js are still in the tree, and the old `road2`/`plate`/`walker` files are unchanged, so a revert restores the v8 site exactly (old og.jpg returns with it). Restore the generator by putting `home_v8.py` back in the `exec(...)` line of build.py and `HERO_PAINTING = "road2"`.

## Verified locally (Chrome 1440x900, Chrome phone emulation 390x844, reduced motion)
- Walk: scale 1.00 → 0.41; feet alternate; trail 0 → 26 prints; followers 0 → 5; scene fades in.
- Reduced motion: walk follows scroll without stepping, same prints/followers, no console errors.
- Zero console errors / failed requests, no horizontal scroll, on /, /drop/, /founder/, /shop/, /write/, /privacy, /terms, /support, /404.html at both widths.

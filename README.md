# NARR0W site v2 (redesign)

Static site. Publish directory `.` (see render.yaml). Pages: `/`, `/shop/`, `/founder/`, `/privacy`, `/terms`, `/support`.

- Source of the generated pages: `../narr0w-site-v2-build/build.py` (run `python3 build.py` from this folder). CSS is `assets/css/v2.css`.
- Privacy, terms, support and 404 are copied unchanged from `/workspace/narr0w-site/` and still use the old `assets/css/site.css` (black and silver). Swap in the rewritten legal text when ready.
- Shop waitlist (`/shop/#waitlist`) has no backend. Set `data-mailto` on the `#wl` form or wire an endpoint. See the TODO comment in `shop/index.html`.
- Paintings are text-free crops of the oil covers, as AVIF + WebP at 560w and 1000w.

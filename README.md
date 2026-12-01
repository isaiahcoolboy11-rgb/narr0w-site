# NARR0W site

Static marketing and legal site for NARR0W. Deploys as a free Render Static Site via `render.yaml` (publish dir `.`).

## Pages

- `/` home
- `/privacy` privacy policy
- `/terms` terms of use
- `/support` contact and FAQ

Clean URLs are directories with `index.html`.

## Before this goes live

Replace every highlighted placeholder (the effective date is set to December 1, 2026):

- `[LEGAL NAME]`
- `[STATE]`
- `[MAILING ADDRESS]`
- `[CONTACT EMAIL]`
- `[RETENTION]` (how long usage and diagnostic events are kept)

Do not invent these. Leave them until they are filled in.

## Host

Recommended: a free Render Static Site (Render is already connected). Point it at this folder, with publish directory `.` and no build command. Attach narr0wapp.com later, after the domain is pointed here.

GitHub Pages also works if the repo is public, or on a paid GitHub plan for a private repo.

## Fonts

Body type is a subset of Inter (SIL Open Font License), served as woff2. The hero wordmark is outlined from Big Shoulders Display (also SIL OFL) and does not require the live font.

`robots.txt` and `sitemap.xml` use https://narr0wapp.com.

# Zensical Migration TODO

Genuine pre-existing content gaps found while migrating this book to build
with Zensical alongside MkDocs (2026-12-02). None of these are new
regressions caused by the migration itself; none were fabricated or
silently "fixed" with placeholder content. This file is excluded from the
built site via `exclude_docs:` in `mkdocs.yml`.

## Missing MicroSim: celebration-animation-tester

`docs/sims/shared/animations/index.md` links to
`../celebration-animation-tester/index.md`, a MicroSim intended to preview
all 14 shared celebration animations interactively. That sim was never
built — there is no `docs/sims/shared/celebration-animation-tester/`
directory at all. This is the one warning `mkdocs build --strict` and
`zensical build -s` both still report after this migration; both builders
otherwise build clean. Needs a real MicroSim built at that path, or the
link removed if the tester is no longer planned.

## Missing image: docs/sims/index.md

The MicroSims index page's `image:` frontmatter points at
`sims/index-screen-image.png`, which does not exist anywhere in the repo.
The page builds fine (no `image:` means no social-preview tags are emitted
for it, no build error), but its social-media preview card has no image.
Needs a real screenshot generated and saved at that path, or the
`image:`/matching `social:` frontmatter removed if no index-screen image is
wanted.

## No dedicated cover.png

`bk-check-social-cover` requires the home page's `og:image` basename to be
exactly `cover.png`. This repo has never had a file by that name — the home
page (`docs/index.md`) uses the site logo (`img/logo.png`) as its
social-preview image instead, which is a real, existing file, just not a
purpose-built cover image. Not renamed/duplicated as part of this
migration since that's a branding decision for the author, not an infra
fix. If a dedicated cover image is wanted, add `docs/img/cover.png` and
point `docs/index.md`'s `image:` frontmatter at it.

## Tracked `site/` build output (pre-existing, unrelated to Zensical)

37 files under `site/` are committed to `main` despite `site/` being in
`.gitignore` (confirmed via `git ls-files site/`), going back to at least
commit `0829ee9`. This causes `site/sitemap.xml` (and potentially other
tracked files under `site/`) to show as locally modified after every local
build. Left untracked-but-present as-is, matching the same class of
pre-existing issue found in other repos during the fleet rollout
(`lambda-graph-visualization`) — worth a deliberate `git rm -r --cached
site/` cleanup at some point, but that's a separate decision from this
migration.

## Inert `og:image:` / `twitter:image:` frontmatter keys

9 pages (the cover plus 8 MicroSim pages with a real `image:` field) also
carry unused `og:image:` and `twitter:image:` top-level frontmatter keys
(duplicating the same path as `image:`). Nothing in either builder's social
override reads these keys — they're harmless dead weight, not fixed since
removing them has no effect on the built site.

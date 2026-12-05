---
version: 1
slug: "site-index-html"
primary_target: "site/index.html"
related_targets: ["scripts/build-site.js"]
---

# Surface: ken.rajnandan.com landing page

Scope: `site/index.html`, the landing page (Persuade). The docs pages that `scripts/build-site.js` generates from PROVENANCE.md, benchmarks/results/*.md and docs/agent-portability.md are Read surfaces in the same world: the world owns their frame, the reading column stays calm.

Audience: developers who use AI coding agents. Action: install ken on their host. Proof: run 20260826-203814 (the parse_duration rewrite, 6 of 6 vs 0 of 6, median survival 8/9 both arms) and the root-cause miss from the same runs. Constraints: no Thompson portrait or mascot use; install reachable in the first viewport; no generic AI-tool look; say plainly how good ken is, backed by linked results.

## Direction contract

THESIS: The page is an annotated game: one benchmark ticket laid out as a tournament scoresheet, where the fourth patch earns ?? and the rewrite earns !. It refuses the dark developer-tool page: centered headline, terminal box, grid of feature cards.

OWN-WORLD: A printed scoresheet. Sage-tinted form paper (sage-50), every rule, header and cell border in sage-700, tints from sage-100 and sage-200, ink in sage-900, and the annotator's red reserved for judgments. Narrow condensed grotesk for form labels and display; a monospace only for moves, code and commands. Square corners, ruled cells, numbered rows, a vertical evaluation bar. Annotation symbols (?? ? ! !!) are the only ornament and always carry their word.

STORY: The visitor sees the same ticket played twice, believes ken changes agent behavior because every number links to its result file, copies the install command for their host, then reads the loop, the rules, the provenance and the results.

FIRST VIEWPORT: Top strip: pixel-k logo, name, nav. Left edge: full-height evaluation bar, 6 of 6 against 0 of 6. No header field band (the user removed it); phones show the evaluation bar as a thin six-cell strip above the headline. Headline "Ken Thompson's coding rules for your AI agent." near 100px. One-line offer. Move table rows 1 to 4, row 4 split ?? and !. Row 5, "Install": the install command with host tabs and Copy, inside 900px.

FORM: Annotated game (computer-chess game review on a printed scoresheet), position 5 of 7 on the ordered list, seed:46c9ec6c58360ef0. Signature interaction: step through the game with the arrow keys or back and next buttons; each move shows its real code and a written note. Motion grammar: a step slides the row highlight and lands its annotation; nothing else moves.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- The site goes live only after the user adds a Namecheap DNS record (CNAME `ken` to `rajnandan1.github.io`), sets Pages to deploy from GitHub Actions, and enters `ken.rajnandan.com` as the custom domain in the repo's Pages settings.

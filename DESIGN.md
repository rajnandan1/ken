---
name: ken
description: "Try it, and if it doesn't work, throw it out and do it again."
colors:
  sage-50: "#ebfde8"
  sage-900: "#1a2818"
  sage-700: "#445941"
  sage-500: "#6e8a6a"
  sage-200: "#cadfc6"
  sage-100: "#def2db"
  annotator-red: "#b9322a"
  sage-600: "#5b7457"
  board-white: "#ffffff"
typography:
  display:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(48px, min(7.6vw, 10.5svh), 96px)"
    fontWeight: 850
    lineHeight: 0.92
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  headline:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(40px, 5vw, 64px)"
    fontWeight: 850
    lineHeight: 0.95
    fontVariation: "'wdth' 62"
  headline-doc:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(38px, 5vw, 60px)"
    fontWeight: 850
    lineHeight: 1
    fontVariation: "'wdth' 62"
  title:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    fontVariation: "'wdth' 70"
  title-doc:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    letterSpacing: "0.01em"
    fontVariation: "'wdth' 72"
  subtitle-doc:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    fontVariation: "'wdth' 80"
  lede:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(19px, 1.7vw, 23px)"
    fontWeight: 400
    lineHeight: 1.38
    fontVariation: "'wdth' 92"
  body:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  body-prose:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.62
  label:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 650
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 75"
  annotation-symbol:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "26px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0"
    fontVariation: "'wdth' 62"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, Menlo, monospace"
    fontSize: "15px"
    fontWeight: 700
  label-small:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 750
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 75"
  code-block:
    fontFamily: "JetBrains Mono, ui-monospace, Menlo, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.62
  small:
    fontFamily: "Archivo, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
rounded:
  none: "0px"
spacing:
  page-pad: "clamp(16px, 4vw, 56px)"
  page-max: "1320px"
  cell-x: "14px"
  section-doc: "56px"
  block-top: "88px"
  block-bottom: "96px"
components:
  button-install:
    backgroundColor: "{colors.sage-900}"
    textColor: "{colors.sage-50}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "9px 16px"
  button-install-hover:
    backgroundColor: "{colors.sage-700}"
    textColor: "{colors.sage-50}"
  button-copy:
    backgroundColor: "{colors.sage-900}"
    textColor: "{colors.sage-50}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    width: "84px"
  button-copy-done:
    backgroundColor: "{colors.sage-700}"
    textColor: "{colors.sage-50}"
  button-copy-fail:
    backgroundColor: "{colors.annotator-red}"
    textColor: "{colors.sage-50}"
  tab:
    backgroundColor: "{colors.sage-50}"
    textColor: "{colors.sage-700}"
    rounded: "{rounded.none}"
    padding: "5px 12px"
  tab-selected:
    backgroundColor: "{colors.sage-700}"
    textColor: "{colors.sage-50}"
  command-line:
    backgroundColor: "{colors.sage-50}"
    textColor: "{colors.sage-900}"
    typography: "{typography.mono}"
    rounded: "{rounded.none}"
    padding: "7px 12px"
  table-header:
    backgroundColor: "{colors.sage-700}"
    textColor: "{colors.sage-50}"
    typography: "{typography.label}"
    padding: "8px 14px"
  table-cell:
    backgroundColor: "{colors.sage-50}"
    textColor: "{colors.sage-900}"
    padding: "10px 14px"
  code-board:
    backgroundColor: "{colors.board-white}"
    textColor: "{colors.sage-900}"
    typography: "{typography.mono}"
    rounded: "{rounded.none}"
    padding: "16px 20px"
  footer:
    backgroundColor: "{colors.sage-900}"
    textColor: "{colors.sage-50}"
    padding: "40px 0 48px"
---

# Design System: ken

## Overview

**Creative North Star: "The Printed Scoresheet"**

The site is a tournament scoresheet printed on sage-tinted form paper. The whole palette is one Sage ramp: sage-50 is the paper, sage-700 draws every frame, header band and cell rule, sage-900 is the ink, and sage-100 and sage-200 are the quiet fills. The annotator's red is the only colour from outside the ramp, and it marks judgments and the reader's own point of contact. The page reads as a filled-in form, not as a developer-tool landing page: ruled cells, numbered rows, square corners, condensed uppercase labels, and no surface that floats above another.

The world has two registers on the same paper. The landing page persuades: display type near 100px at 62% width, a vertical evaluation bar, a move table, a replay board. The docs pages read: the same strip, footer, headings and ruled tables frame a calm 72ch reading column at 17px. Density is high inside the frames and generous between them; whitespace sits between sections, never inside a cell.

The only ornament is the chess annotation symbol (?? ? ! !!), and it always carries its word. Nothing glows, blurs, rounds or lifts.

**Key Characteristics:**
- One Sage ramp for the whole page: sage-50 paper, sage-700 for every rule and header band, sage-900 ink for text, sage-100 and sage-200 for fills.
- Archivo variable, self-hosted, used across its width axis: 62% for display, 70 to 80% for titles, 75% for labels, 85 to 100% for reading.
- JetBrains Mono for code, commands, run ids and dates, with ligatures off.
- Square corners and visible rules at three fixed weights; no shadows.
- Annotation symbols with words as the one ornament.

## Colors

A form-paper palette taken from one Sage ramp (50 #EBFDE8, 100 #DEF2DB, 200 #CADFC6, 300 #AEC5AB, 400 #90AA8D, 500 #6E8A6A, 600 #5B7457, 700 #445941, 800 #2E402C, 900 #1A2818). The build uses steps 50, 100, 200, 500, 600, 700 and 900; steps 300, 400 and 800 have no role yet. One red from outside the ramp marks judgments, and code boards stay pure white.

### Primary
- **Board Sage** (sage-700, var(--green)): every frame, header band, cell rule, section rule, link colour, form-label colour, the evaluation bar's field, the bold numbers in the offer, the logo square, the favicon square (with a sage-50 k), the selection fill and the scrollbar thumb. It is the colour of the printed form itself.
- **Bright Sage** (sage-500, var(--green-hi)): the link underline on the ink footer only, where Board Sage would vanish against ink.

### Secondary
- **Annotator's Red** (annotator-red, var(--red)): the ?? and ? judgments, REVERT verdicts, and the reader's point of contact: the focus ring (3px solid, 2px offset), the text caret, the underline on hover and on the current nav item, the failed-copy state, and the note number of the decisive move. It is darkened to #b9322a so that it holds 4.5:1 on sage-100 (5.0:1 measured).

### Neutral
- **Sage Paper** (sage-50, var(--paper)): the page ground and the fill of tabs, command lines and tables.
- **Sage Ink** (sage-900, var(--ink)): body text, headings, the install and copy buttons, the six cells of the evaluation bar, and the footer ground.
- **Pencil Sage** (sage-600, var(--muted)): secondary text: the planted-move label, moves both arms share, pane notes, lines of code outside the current fix.
- **Row Sage** (sage-200, var(--tint)): the current-move highlight, the install row, the highlighted code line, inline-code borders, and the light column dividers inside tables.
- **Soft Sage** (sage-100, var(--tint-soft)): inline-code fill, pane headers, blockquotes, the limits note, the pager hover and the closing install section.
- **Board White** (board-white): the code surfaces only (the replay board and prose code blocks), so code sits on a whiter sheet than the paper. It has no custom property; the build writes it as a literal.

### Named Rules
**The One Board Rule.** Structure is sage-700. A frame, header band or section rule takes Board Sage; a quieter divider inside a frame takes Row Sage; on a Board Sage or ink ground, a rule inverts to Sage Paper or Sage Ink. Every colour except the annotator's red and Board White comes from the Sage ramp; neutral grey borders do not exist in this world.

**The Annotator's Red Rule.** Red is the only colour outside the Sage ramp. It marks a judgment or the reader's point of contact (focus, caret, hover underline, failure). It never fills a section, a heading band or decoration.

## Typography

**Display Font:** Archivo variable, self-hosted (weight 100 to 900, width 62% to 125%), with Helvetica Neue and Arial as fallback
**Body Font:** Archivo at its default width
**Label/Mono Font:** JetBrains Mono (400 to 700, self-hosted), with ui-monospace and Menlo as fallback

**Character:** One grotesk does every job by moving along its width axis: squeezed to 62% and heavy for the headlines a scoresheet shouts, near full width for reading. The monospace is the notation of the game: moves, commands and numbers that a reader might copy.

### Hierarchy
- **Display** (850, clamp(48px, min(7.6vw, 10.5svh), 96px), so short screens shrink it by height, line-height 0.92, width 62%, uppercase): the landing headline only. It opens the sheet with no gap above it.
- **Headline** (850, clamp(40px, 5vw, 64px), line-height 0.95, width 62%, uppercase): landing section headings. On docs pages the page title uses the same voice at clamp(38px, 5vw, 60px), line-height 1, capped at 28ch.
- **Title** (800, 28px, width 70%, uppercase): subsections on the landing. Docs section headings use 30px at width 72%, uppercase, with a 3px Board Sage rule above; docs subsections use 22px at width 80% in sentence case.
- **Lede** (400, clamp(19px, 1.7vw, 23px), line-height 1.38, width 92%, 70ch): the one-line offer under the landing headline. It states the benchmark result itself, with the two numbers (6 of 6, 0 of 6) in Board Sage at weight 750; on phones the offer is 17px at line-height 1.36. Section ledes use 19px at 68ch.
- **Body** (400, 18px, line-height 1.55; 17px on phones): the landing. Docs prose uses 17px at line-height 1.62, 72ch per line.
- **Label** (650 to 800, 11 to 15px, letter-spacing 0.08em, width 75%, uppercase): table column headers, nav links, button text, pane and board headers, ratings, the pager direction.
- **Mono** (400 to 700, 0.86em inline, 14 to 15px in commands and code blocks, ligatures off): code, commands, run ids and result dates.

### Named Rules
**The Width Axis Rule.** Hierarchy comes from width as much as from size: the louder the role, the narrower the face. Do not add a second display family; move Archivo along its width axis.

**The Label Is a Form Field Rule.** The uppercase condensed label belongs to something it names: a field, a column, a control, a pane. It never stands alone above a heading as a tagline.

## Layout

The page is a centred sheet 1320px wide with fluid side padding (clamp(16px, 4vw, 56px)). The top strip is 68px tall and closed by a 3px Board Sage rule. Landing sections are full-width bands, each opened by a 3px Board Sage rule, with 88px above and 96px below the content (64px and 72px on phones). Docs pages start 56px below the strip and keep every child at 72ch except tables and code blocks, which run the full sheet width.

The landing first viewport is a two-column grid: a 48px evaluation bar, then the sheet body (gap 28px). The bar is capped at calc(100svh - 114px) so it never runs past the first viewport. The replay board is a two-column grid: a move list of 260 to 340px, then the board.

Cells pad 7 to 10px vertically and 14px horizontally. Tables scroll inside their frame rather than overflow the page.

On screens wider than 720px and at most 860px tall, rows 1 to 3 of the move table (the three old fixes the benchmark planted) fold into one "1–3 The function already has three old fixes" row, so the install row stays in the first viewport. The landing has no header fields band above the headline.

Breakpoints: at 980px the nav wraps to its own row and two-column grids (replay, miss, hosts) stack. At 720px the evaluation bar becomes a 10px horizontal strip of six cells above the headline, with its labels hidden; the strip drops the in-page nav links (Example, Rules); and the move table and sources table turn each row into a stacked card, with the column header repeated as a small label inside the cell.

## Elevation & Depth

The system is flat. There are no shadows anywhere. Depth comes from rules and fills only: a 2px Board Sage frame around a sheet, a Board Sage header band, Row Sage for the current row, and Board White for code against Sage Paper.

### Named Rules
**The Ruled Not Lifted Rule.** A surface is separated by a rule, never by a shadow, blur or offset. Rule weight is fixed: 3px Board Sage for page and section rules, 2px for a frame around a table, board or list, 1px for rows, cells and small controls.

## Shapes

Every corner is square (0px). Frames are rectangles closed by rules; tabs, command lines and buttons share rules with their neighbours like cells on a form. The one exception is the pixel k logo, whose square keeps its own corner (16 of 256) as a brand asset.

## Components

### Buttons
- **Shape:** square (0px), filled, no border.
- **Install (strip):** Sage Ink fill, Sage Paper text, uppercase label type at 15px, padding 9px 16px. Hover turns the fill Board Sage. On press it scales to 0.97 over 160ms.
- **Copy:** an Ink block fused to the right end of a command line, at least 84px wide and full line height, uppercase label at 13px. After a copy it turns Board Sage and reads "Copied"; on failure it turns Annotator's Red and reads "Press Ctrl+C"; it resets after 1.8s. Every button scales to 0.97 over 160ms on press; reduced motion turns the press scale off.
- **Board controls (Back, Next):** a 1px Sage Paper outline on the Board Sage header band, uppercase label at 13px. Hover inverts to a Sage Paper fill with Board Sage text; disabled drops to 40% opacity.
- **Focus:** every control takes the 3px Annotator's Red outline with a 2px offset.

### Tabs
- **Style:** a row of cells inside one 1px Board Sage frame, divided by 1px Board Sage rules. The unselected tab is Sage Paper with Board Sage text at 14px, width 85%; the selected tab is a Board Sage fill with Sage Paper text.
- **Behaviour:** the left and right arrow keys move the selection; only the selected tab is in the tab order.

### Command line
- **Style:** a 1px Board Sage frame on Sage Paper, mono at 15px weight 700, up to 720px wide, with the Copy button fused on the right. On phones the command wraps instead of scrolling.

### Ruled tables
- **Frame:** 2px Board Sage around the table, on Sage Paper.
- **Header:** a Board Sage band with Sage Paper text in uppercase label type: 13px weight 650, width 75%, letter-spacing 0.08em. Every table, landing and docs, uses the same header.
- **Rows:** a 1px Board Sage rule between rows; Row Sage rules between columns. Numerals are tabular.
- **Links in the results table:** Ink text with a 1px Board Sage underline; hover turns the underline Annotator's Red.
- **Verdicts:** KEEP is Board Sage weight 800; REVERT is Annotator's Red weight 800, also inside headings.

### Navigation
- **Strip:** the logo square, the lowercase name "ken" at 26px weight 800, then uppercase label links at 15px in Board Sage. Hover and the current page turn the link Ink with a red underline. The Install button closes the row. On phones the nav takes its own row and drops the in-page links (Example, Rules).
- **Pager (docs rounds):** two cells in a 2px Board Sage frame, divided by a 1px rule, with a small uppercase Board Sage direction label above each title. Hover fills the cell Soft Sage.

### Annotation mark (signature)
The symbol (?? ? ! !!) at 26px weight 900, width 62%, followed by its word in uppercase label type at 12px. Red for ?? and ?, Board Sage for ! and !!. The neutral "old fix" variant is a Pencil Sage label in a 1px frame, without a symbol. Large instances set the symbol at 64px. When a move is selected with Back, Next or a click, its mark lands: it scales from 1.25 to 1 and fades in from 40% over 240ms on the ease-out curve. Steps taken with the arrow keys do not animate.

### Evaluation bar (landing signature)
The evaluation bar is a 48px Board Sage field, framed in 2px Sage Ink, holding six Sage Ink cells split by 2px Board Sage gaps, with vertical labels at each end, capped at calc(100svh - 114px). On phones it turns into a 10px horizontal strip of the same six cells above the headline, without labels. It belongs to the landing's first viewport; other surfaces do not copy it.

### Replay board (landing signature)
A move list beside a code board. The list's current row carries a Row Sage highlight that slides between rows (240ms, cubic-bezier(.16,1,.3,1)); the board shows the real code with the current fix lines in Row Sage and bold, and one written note per move. Arrow keys and Back and Next step the game. Arrow-key steps move the highlight with no slide and no landing. With reduced motion, the slide and the landing are off.

### Footer
Sage Ink ground under a 3px Board Sage rule, with the inverted logo, the tagline at 22px weight 750, the credit line, and Sage Paper links underlined in Bright Sage.

## Do's and Don'ts

### Do:
- **Do** draw every frame, header band and section rule in Board Sage, at 3px for page rules, 2px for frames and 1px for rows.
- **Do** keep every corner square (0px) and every surface flat.
- **Do** put a word next to every annotation symbol: "?? fourth patch", "! rewrite", "? mistake".
- **Do** set code, commands, run ids and dates in JetBrains Mono with ligatures off.
- **Do** keep docs prose at 17px, line-height 1.62 and 72ch, and let only tables and code blocks run the full sheet width.
- **Do** use the 3px Annotator's Red outline with a 2px offset for every focus state.

### Don't:
- **Don't** use a shadow, blur, soft gradient or rounded corner on any surface; the evaluation bar's gaps between cells are rules, not a gradient.
- **Don't** use red to fill a section or a band, or as decoration; it marks judgments and the reader's point of contact only.
- **Don't** use an annotation symbol without its word, or as a bullet or icon.
- **Don't** set the uppercase label above a heading as a tagline; it labels a field, column or control.
- **Don't** introduce neutral grey borders, a colour from outside the Sage ramp other than the annotator's red, or a second display family; quiet dividers use Row Sage, and display type moves along Archivo's width axis.

# DESIGN.md: rules for shunkaixu.com

Read this before changing how any page looks. It is for Shunkai and for any AI tool working on the site.

## 1. Start from references, not from a blank prompt

Before designing a page, pick one or two real sites to measure against, and say which part you are borrowing (layout, type, spacing). Don't borrow everything.

- **zigao.wang**: projects shown as cards with a screenshot, a one-line description, the platform, and links.
- **The site's own practice room**: the current best page here; match its level of finish.

## 2. Show the work

A visitor should see what you made within one scroll.

- Every project gets: name, platform tag, **one sentence** that says what it is, one or two sentences of detail, and links (Try it / Source / Demo).
- Big projects get a real screenshot or photo. Small or unfinished ones get a text card. No fake screenshots and no placeholders.
- Say each thing once. If the hero says "cellist and student developer", nothing below repeats it.

## 3. Type: three faces, each with one job

| Face | Job | Never |
|---|---|---|
| Newsreader Display (`--display`) | Headings, names, big numbers | Body text |
| Newsreader Text (`--serif`) | Everything you read | Labels |
| Geist Mono (`--mono`), uppercase, tracked | Small labels, tags, buttons, times | Sentences |
| Caveat Brush | The signature in the footer only | Anything else |

Sizes: body 19px; lead text 21px; card titles 23–28px; section headings 30–46px; the page title (h1) is the only huge text.

## 4. Colour: every colour has a job

- `--paper` / `--sheet`: page background / raised surfaces (cards).
- `--ink`: text and the one main button. `--ink-2`: secondary text. `--muted`: labels and captions. `--rule`: lines.
- `--orange`: the **only** accent. Use it for something active, playing, or a win ("1st place"), and for hover. If more than a few things on one screen are orange, it stops meaning anything.
- `--blue`: diagrams only.
- No gradients, no purple, no glows.

## 5. Spacing and layout

- Use the spacing scale (`--s1` … `--s8`, `--sec` between sections). Never type a random number of px for a gap.
- 12-column grid (`.cols`). Text is left-aligned. Don't centre whole sections.
- Each section starts the same way: heading on the left, a small "more →" link on the right, a line underneath.
- Line length for reading: about 30–36em max.

## 6. Photos

- Real photos of you playing, from real concerts. No stock photos, and no AI images of you.
- One photo per section at most. Crop on purpose: the face and the cello, not the empty stage.
- Write a caption that says what and when (piece, place, year).

## 7. Motion: one idea per page

- A page gets at most one "wow" interaction (home: the cello player; practice: the timer). Everything else stays still.
- Hover changes are small: colour, or 2–4px of movement.
- Always respect `prefers-reduced-motion`.

## 8. Words

- Plain and specific: numbers, names, places. "Won first place at the HKU AI Workshop" beats "award-winning".
- No hype words (revolutionary, seamless, cutting-edge, unlock, elevate).
- Never invent facts about Shunkai: pieces, prizes, dates, people. If something isn't known, ask.
- Credit people you built things with.

## 9. Things that make a site look AI-made (don't)

Purple/indigo gradients · everything centred · rows of three identical icon cards · emoji as icons · Inter as the only font · glassmorphism · "Get started" buttons that go nowhere · the same sentence said three ways.

## 10. Before you push

1. Look at it at 1440px wide, at phone width (375px), and in dark mode.
2. **Five-second test:** show the home page to a friend for five seconds. Can they say who you are and one thing you made? If not, fix the top of the page.
3. `npx astro build` passes.
4. Compare against the reference from rule 1, side by side. Is it as clear?

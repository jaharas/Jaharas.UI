@AGENTS.md

# Jaharas storefront: design rules

Handmade bead jewellery store. The full spec is `docs/lld.md` (Part A, sections A2 and A3). This file is the short, binding version, taken from the code as built (`styles/tokens.css`, `components/site/site-header.tsx`, `components/site/home-hero.tsx`). If this file and the code disagree, fix one of them; don't add a third value.

The direction is **a maker's work table, not a template**: real photos, calm paper-coloured pages, and the beads providing the colour.

## STRICT RULES (never break these)

1. **Never use generic SaaS card grids.** No rows of identical rounded cards (icon, title, blurb) in a 3-up or 4-up grid, no "feature" cards, no pricing-table layouts. Product lists are photo, name and price on paper, with no card chrome. Home sections use an uneven, editorial grid.
2. **Never use default gradients.** No `bg-gradient-*`, `linear-gradient`, `radial-gradient`, gradient text, glows, glassmorphism (`backdrop-blur`) or drop shadows on cards. Rose gold appears only as a **thin line** (rule, underline, focus ring) or the solid primary button fill, never as a gradient. Layers are separated by `--paper-raised` plus a 1 px `--line` hairline, never by shadows.
3. **Never use unapproved fonts.** Approved fonts are **Young Serif** (display and headings), **Figtree** (everything else) and Geist Mono (code or dev tooling only, never on shopper-facing UI). No other families, no system-font fallbacks used as a design choice, no script fonts faking handwriting (the maker's handwriting is a scanned image), and no icon fonts.
4. **No raw values in components.** Use the tokens below through their Tailwind names (`bg-paper`, `text-rose-ink`, `border-line`, `font-display` and so on). No hex values, no Tailwind palette colours (`zinc-*`, `slate-*`, `black`, `white`) and no off-scale spacing.
5. **No stock or AI imagery, no emoji, no exclamation marks, no countdown timers or fake scarcity.** When a real photo doesn't exist yet, show a labelled empty frame (see `HomeHero`).

## Colour palette

Defined once in `styles/tokens.css` and mapped to Tailwind in `app/globals.css` (`--color-*`).

| Token | Hex | Tailwind | Use |
|---|---|---|---|
| `--paper` | `#F7F2EC` | `bg-paper` | Page background, header bar |
| `--paper-raised` | `#FFFDFA` | `bg-paper-raised` | Menu panel, drawers, checkout panels, empty photo frames |
| `--ink` | `#2A2421` | `text-ink` | Body text, headings, menu items (13.7 : 1) |
| `--ink-soft` | `#6B5F58` | `text-ink-soft` | Eyebrows, captions, menu numbering (5.5 : 1) |
| `--line` | `#E4D9CF` | `border-line` | 1 px hairlines, input borders, header bottom border |
| `--rose` | `#B4746A` | `rose` | **Decoration only**: rules, underlines, focus ring, selected swatch. Never body text (3.3 : 1) |
| `--rose-ink` | `#8E4F47` | `text-rose-ink` / `bg-rose-ink` | Rose text, primary button fill with white text, link colour (5.6 : 1) |
| `--leaf` | `#3F6B4F` | `text-leaf` | In stock, success, delivered |
| `--alert` | `#A23B2E` | `text-alert` | Errors |
| `--amber` | `#8A5A0B` | `text-amber` | Made to order, low stock |

- shadcn variables are mapped onto these colours: `--background` is paper, `--foreground` is ink, `--primary` is rose-ink, `--border`/`--input` are line, and `--ring` is rose.
- Any text pair must be at least 4.5 : 1.
- There is no dark mode in the design; don't design for `.dark`.

## Typography

Loaded in `app/layout.tsx` via `next/font/google`, Latin subset, `display: "swap"`.

| Role | Font | Mobile / desktop | Weight, line height | Classes in use |
|---|---|---|---|---|
| Display (hero, collection titles) | Young Serif (`font-display`) | 32 / 52 px | 400, 1.1 | `font-display text-[32px] lg:text-[52px] leading-[1.1] font-normal` |
| Heading (product name, sections) | Young Serif | 24 / 32 px | 400, 1.2 | |
| Wordmark | Young Serif | 24 px | 400, 1 | `font-display text-[24px] leading-none` |
| Menu items | Young Serif | `clamp(32px, 7vw, 44px)` | 400, 1.15, sentence case | (in StaggeredMenu styles) |
| Body | Figtree (`font-sans`) | 16 / 17 px | 400, 1.6 | `text-[16px] lg:text-[17px] leading-[1.6]` |
| Label, button, nav action | Figtree | 14 / 15 px | 600, 1.2, `tracking-[0.02em]` | `text-[15px] font-semibold tracking-[0.02em]` |
| Price | Figtree, tabular figures | 20 / 22 px | 600 | add `tabular-nums` |
| Small print | Figtree | 13 px | 400, 1.5 | `text-[13px]` |

- Body text never goes below 16 px on phones.
- Young Serif has one weight (400). Never fake bold it.
- No all-caps headings and no negative letter-spacing.

## Spacing, shape, layout

- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48, 64, 96 px only (Tailwind `1 2 3 4 6 8 12 16 24`).
- **Page gutter:** `--gutter`, 16 px on phones and 32 px from 768 px up. Use `px-(--gutter)`.
- **Content width:** `max-w-(--content-max)` (1200 px), centred with `mx-auto`.
- **Header height:** `--header-h` (64 px). The shop layout offsets content with `pt-(--header-h)`.
- **Radius:** `--radius` is 2 px (buttons and inputs), photos have 0 radius, and 999 px is for colour swatches only. No pill buttons.
- **Borders:** 1 px `--line` at rest; 1.5 px `--rose` for focus and selected states.
- **Focus style:** `focus-visible:outline-[1.5px] focus-visible:outline-offset-2` (or `-4`) plus `focus-visible:outline-rose`.
- **Tap targets:** at least 44 × 44 px (`min-h-11`).
- **Links:** underline in `decoration-rose decoration-[1.5px] underline-offset-[6px]`.
- **Hero layout:**
  - Phones: one column, photo `aspect-[4/5]` first, then text.
  - `lg`: a 12-column grid, with the photo in 7 columns (`lg:aspect-[5/6]`) and the text in 5, bottom-aligned.
  - Spacing: `gap-6 lg:gap-8`, `pb-12 lg:pb-24`.
- **Photos:** square-cornered, fixed aspect ratios (no layout shift), `next/image` with correct `sizes`. Only the LCP image gets `preload` (`priority` is deprecated in Next 16).

## Animation style

Motion is quiet and quick, and it only ever reveals content; it never decorates.

- **CSS tokens:**
  - `--dur-hover` is 160 ms (hovers, colour changes).
  - `--dur-section` is 240 ms (sections, drawers).
  - `--ease-out` is `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Hero title:** React Bits `SplitText`, set to `splitType="words"`, `effect="rise"`, `mask`, `trigger="load"`, `delay={70}` (ms between words), `duration={0.9}`.
- **Hero supporting content:** `FadeContent`, set to `effect` `"fade"` (the default), `trigger="mount"`, `delay={0.35}`, `duration={0.6}`, `stagger={0.08}`.
- **Menu:** `StaggeredMenu` keeps its built-in GSAP timings:
  - Layers: 0.5 s, `power4.out`, 0.07 s apart.
  - Panel: 0.65 s.
  - Items: 1 s, 0.1 s stagger.
  - Close: 0.32 s, `power3.in`.

  It is the only motion allowed to run longer than 240 ms.
- **Reduced motion:** everything turns off under `prefers-reduced-motion`. `globals.css` zeroes CSS animations and transitions; SplitText and FadeContent check it themselves; StaggeredMenu jumps straight to its end state.
- **Banned:** parallax, auto-playing carousels, looping or ambient animation, cursor effects, hover tilt, scroll-jacking, and animated backgrounds (shaders, particles, noise).

## React Bits usage rules

Registry: `@react-bits` in `components.json` (`https://reactbits.dev/r/{name}.json`).

1. **Install from the registry only.** Use the `-TS-TW` variant: `npx shadcn@latest add @react-bits/<Name>-TS-TW`. Don't copy code from the website by hand.
2. **Approved components:**
   - `StaggeredMenu` (site menu)
   - `SplitText` (display titles)
   - `FadeContent` (revealing supporting content)

   **Ask the user before adding any other component.** Most of the catalogue (Aurora, Particles, GlassSurface, ElectricBorder, GradientText, SplashCursor, BlobCursor and similar) breaks the strict rules above and is not allowed.
3. **Installed files are ours to edit.** They land in `components/`. Restyle them to the tokens:
   - Replace hard-coded colours (`#fff`, `#000`, `#5227FF`, `white`) with `var(--…)` tokens.
   - Remove `backdrop-blur` and drop shadows.
   - Swap fonts to Young Serif or Figtree.
   - Fix lint (`no-explicit-any`, `prefer-const`).
4. **Every component must:**
   - Respect `prefers-reduced-motion`.
   - Keep keyboard access (Escape closes overlays, focus returns to the trigger, hidden panels are `inert`).
   - Never let a full-screen layer block clicks (`pointer-events-none` on the wrapper).
   - Open only external links in a new tab.
5. **Wrap them; don't scatter them.** Pages use our own wrappers (`SiteHeader`, `HomeHero`), which set the approved props. Don't call React Bits components with ad-hoc props in pages.
6. **Client code stays small** (the INP budget is ≤ 200 ms; product pages are capped at 120 KB of JS). GSAP is the only animation library. Don't add Framer Motion, three.js/OGL or other WebGL dependencies that React Bits items pull in.
7. **Text animation goes on real text.** The animated element is still the semantic `h1` or `p`, with its text in the server HTML.

## Copy voice

- Write in the first person plural ("we string each piece by hand…") and use real numbers: bead size, length in cm, weight in g, making time.
- Follow Indian conventions: ₹1,24,999 grouping via `Intl.NumberFormat('en-IN')`, pincode before city, UPI first, WhatsApp for help.
- Never write lines that could sell any brand ("Elevate your style", "Timeless elegance").

## Known gaps

- `components/ui/button.tsx` (shadcn) still uses `rounded-4xl` and `h-9`. Restyle it to a 2 px radius, a 44 px height and rose-ink fill before using it.
- The hero copy in `app/(shop)/page.tsx` is placeholder text; there is no photo yet.
- The bag count in `SiteHeader` is hard-coded to 0 until the cart API exists.

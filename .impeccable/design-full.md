---
name: GardenFood
description: Planificación de huerto frutal por comuna para Chile. Cada especie es un sobre de semillas numerado.
colors:
  primary: "#0a7d3e"
  primary-foreground: "#ffffff"
  ink: "#111111"
  ink-foreground: "#ffffff"
  background: "#ffffff"
  stage: "#f5f5f5"
  accent: "#ededed"
  muted-foreground: "#6b6b6d"
  border: "#e5e5e5"
  input: "#cacacb"
  destructive: "#d30005"
  cosecha: "oklch(0.58 0.12 45)"
  momento-0: "oklch(0.55 0.12 78)"
  momento-2: "oklch(0.5 0.12 40)"
  dark-background: "#0b0b0c"
  dark-card: "#161617"
  dark-stage: "#1d1d1f"
  dark-foreground: "#f5f5f7"
  dark-primary: "#3ccf74"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3.4rem, 8vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.88
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 68"
  display-section:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 0.88
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 68"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.022em"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
  mono:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  base: "12px"
  field: "16.8px"
  sobre: "21.6px"
  panel: "26.4px"
  hero-sobre: "32px"
  pill: "9999px"
spacing:
  gutter-mobile: "16px"
  gutter-tablet: "24px"
  gutter-desktop: "40px"
  stack: "12px"
  group: "28px"
  block: "40px"
  section: "64px"
  section-lg: "96px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ink-foreground}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "4px 14px"
    height: "44px"
  search-pill:
    backgroundColor: "{colors.background}"
    rounded: "{rounded.pill}"
    padding: "6px"
  sobre-stage:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.sobre}"
  panel-stage:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.panel}"
    padding: "24px"
  tabs-list:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.pill}"
    padding: "4px"
    height: "44px"
---

# Design System: GardenFood

## Overview

**Creative North Star: "El Sobre de Semillas"**

Every species is a seed packet. The front is a studio photo of the fruit on a flat grey stage (`stage`), with its catalogue number 01–30 set in condensed display type in the corner. The back is a 12-month strip computed for the visitor's comuna, with the current month in green. The interface is ink on white. Colour comes from the fruit photos, not from the chrome. Green appears only for the one action that matters and for the month that is happening now.

The voice borrows from sport and hardware retail: Nike's huge condensed uppercase type and black or green pills, Apple's neutral body text, negative tracking on headings and restraint with depth, Uber's ink buttons, and Airbnb's segmented search pill. Density is generous on public pages (64–96px section rhythm, full-bleed ink bands) and compact inside the packet itself. Hierarchy comes from scale, photography and space, never from elevation or decoration.

**Key Characteristics:**
- Ink #111 on white, with a #f5f5f5 photo stage and a single brand green.
- Condensed Archivo display (68% width, 800, uppercase, 0.88 leading) for big public moments only.
- The 12-month strip is the repeated structural band, always 12 equal columns.
- A fixed 01–30 catalogue number per species, identical across the site.
- Flat surfaces, 1px hairlines, pill-shaped controls.
- Full-bleed ink bands carry single proof statements.

## Colors

The palette is ink and paper, with one green that means "act" or "now".

### Primary
- **GardenFood Green** (`primary`): the one primary CTA per view ("Ver mi semana", "Crear mi huerto gratis" in the closing band), the active month in every strip, focus rings, the text caret, text selection, the active indicator in the bottom nav, inline action links ("Ficha", "Recibe esto cada semana") and the highlighted pricing plan ring. White on it is 5.3:1.

### Neutral
- **Ink** (`ink`): text, secondary pill buttons, full-bleed proof and closing bands, icon circles, and the poda and cosecha marks in the strips.
- **Paper** (`background`): page and card surface.
- **Photo Stage** (`stage`): the stage behind every fruit photo. Also result panels, the pricing terms panel, the footer, the brand-mark disc and the tabs track.
- **Pressed Grey** (`accent`): hover and accent fill.
- **Quiet Ink** (`muted-foreground`): secondary text, labels and past months. 4.9:1 on stage, 5.3:1 on white.
- **Hairline** (`border`): every divider and card edge.
- **Field Stroke** (`input`): outline-button and field borders.
- **Alarm Red** (`destructive`): errors only.

### Data accents (never for CTAs)
- **Cosecha Clay** (`cosecha`): harvest figures and charts.
- **Momentos** (`momento-0`, `primary`, `momento-2`): the three moments of the year on the species page (Nutrición). Each carries white text. Their fills stay the same in dark mode; only the matching `-ink` text tokens lighten.

### Dark mode
Tokens exist under `.dark`: near-black page (`dark-background`), lifted card (`dark-card`), stage and popover (`dark-stage`), off-white text (`dark-foreground`), and a brighter green (`dark-primary`) with near-black text on it. Borders become `rgb(255 255 255 / 0.1)`. Ink inverts to off-white with dark text on it. Photos drop `mix-blend-multiply` in dark mode.

### Named Rules
**The One Green Rule.** Green is the single interface accent. It marks the one primary action in a view and the current month. Everything else is ink, grey or photo.

**The Photo Colours the Page Rule.** The interface adds no decorative colour: no tinted sections, no coloured icon tiles, no gradients. Warmth comes from the fruit photography on the grey stage.

## Typography

**Display Font:** Archivo variable with the `wdth` axis, condensed to `font-stretch: 68%` (fallback ui-sans-serif, system-ui).
**Body Font:** Archivo at normal width.
**Label/Mono Font:** Geist Mono, for code only.

**Character:** One family in two widths. Condensed heavy uppercase gives the shout. Normal-width Archivo gives calm, neutral reading text with negative tracking on headings.

### Hierarchy
- **Display** (800, 3.4rem → 5.25rem → 6rem, line-height 0.88, uppercase, `display` utility): the page H1 on the landing, explorar, pricing and auth pages. Sized per breakpoint, balanced wrap, often capped at 11–16ch.
- **Display section** (800, 2.75rem → 3.75rem → 4.5rem): section H2s, proof bands, the verbs in the "three decisions" rows, and the result month ("JUL" in green).
- **Catalogue number** (display, 1.35rem in the grid, 2.25rem on the hero packet, tabular figures): the 01–30 number on the stage.
- **Headline** (700, 1.5rem, tracking −0.022em): species name on the hero packet and app titles (`font-heading`).
- **Title** (600, 15–16px, tight tracking): packet names, result comuna (20px), footer column heads.
- **Lead** (400, 17px → 19px, leading-relaxed, 75% foreground): the paragraph under a display heading. Capped at 44–52ch.
- **Body** (400, 15px, leading-snug or leading-relaxed): task lists, panels and auth copy.
- **Small / meta** (400–500, 13–14px, muted): packet meta, disclaimers, nav links (14px, 500).
- **Label** (600, 12px, sentence case): segment labels in the search pill and ticket chips ("Zona central", "Muestra gratis").

### Named Rules
**The Shout Only in Public Rule.** The `display` voice is for big moments on public pages: H1s, section heads, proof statements and catalogue numbers. App titles use normal-width `font-heading`.

**The No Kicker Rule.** No eyebrow or kicker label sits above a heading. The display heading opens the section by itself. Labels are sentence case, not tracked uppercase.

**The Measure Rule.** Paragraphs stay at or below about 62–75ch (observed caps 34–62ch). `p`, `li` and `dd` use `text-wrap: pretty`. `h1`–`h3` use `text-wrap: balance`.

## Layout

The container is `max-w-7xl` (1280px), with gutters of 16px on mobile, 24px from `sm` and 40px from `lg`. Sections breathe at 64px vertical on mobile and 80–96px from `sm`. They are separated by hairline top borders, by a stage-grey band (the Chile map section, the footer) or by a full-bleed ink band (the proof statement and the closing CTA).

The first viewport is an asymmetric two-column grid (`1.12fr / 0.88fr` at `lg`, 56px gap). The left column holds the display H1, the lead, the search pill and the secondary CTA. The right column holds the hero packet. On mobile the columns stack and the packet falls below.

Repeated rows ("three decisions") are fixed-height courses on a 3-column grid at `lg`: verb, text, strip. An ink top rule sits over hairline row dividers. The catalogue is a horizontal snap rail of packets: 44% width on mobile, 30% on `sm`, about 4.3 visible on `lg`. On /explorar it becomes a grid. Auth pages split into a stage panel (fruit photo and display line) and a form column capped at 420px. Below `lg` the stage panel collapses to an 80px band.

Navigation: a sticky top bar (56px, 64px from `sm`) with a translucent blurred paper background. Inside the app, a fixed bottom nav replaces the desktop links below `lg`.

## Elevation & Depth

The system is flat. Depth comes from the grey stage against white paper, from 1px hairlines and from full-bleed ink bands, not from shadows. Interactive surfaces respond with border darkening, a slight scale and a photo zoom, never with lift.

### Shadow Vocabulary
- **Search pill** (`box-shadow: 0 0 0 1px rgb(0 0 0 / 0.02), 0 2px 6px rgb(0 0 0 / 0.04), 0 4px 8px rgb(0 0 0 / 0.08)`): only on the segmented Región · Comuna search pill. Removed in dark mode.

### Named Rules
**The One Soft Shadow Rule.** Exactly one element carries a shadow: the search pill. Cards, packets and panels are flat. Hard offset shadows are never used.

**The Press, Don't Lift Rule.** Buttons scale to 0.97 on press. Clickable cards scale to 0.985 and darken their border to 35% ink. Packet photos zoom by 1.03–1.04 on hover over 500–700ms with `cubic-bezier(0.22, 1, 0.36, 1)`. Under `prefers-reduced-motion`, all of these are removed.

## Shapes

The base radius is 12px, and the scale derives from it. Fields and select triggers use `field` (about 17px). Packet stages use `sobre` (about 22px). Stage panels and pricing cards use `panel` (about 26px). The hero packet uses 32px, split into a rounded-top stage and a rounded-bottom bordered back, so it reads as one packet. Every button, chip, tab, toggle, nav link and status ticket is a full pill. The search pill is a full pill from `sm` and a 28px-radius stacked card on mobile.

Borders are 1px hairlines (`border`). Fields and outline buttons use the slightly stronger `input` stroke. Icons never sit in coloured tiles. A functional icon sits in a 36px ink circle with an ink-foreground glyph.

## Components

### Buttons
Tactile, confident pills that sink when pressed.
- **Shape:** full pill (9999px), 1px transparent border.
- **Primary (green):** the one action per view. Size `lg` is 48px tall with 24px side padding and 15px medium text. The default size is 40px.
- **Ink:** secondary action ("Crear mi huerto gratis" on the hero, "Entrar" and "Crear cuenta" in the top bar). Hover mixes in 18% paper.
- **Outline:** tertiary action ("Ver las 30", "Ya tengo cuenta"). Paper fill with an `input` stroke; hover turns the border to ink. On ink bands it becomes a transparent pill with a 30% ink-foreground stroke.
- **Ghost / link:** quiet nav actions; text links in green with an underline on hover.
- **Hover / Focus:** primary hover darkens 14% toward black. Focus shows a 3px ring at 50% green. Active scales to 0.97 over 150–160ms. Disabled primary turns muted grey with muted text.

### Chips / Tickets
- **Style:** 24px pill with a 1px `input` stroke and 12px semibold ink text ("Zona central"). A paper-filled pill sits on the stage for status ("Muestra gratis", "Con cuenta" with a lock icon).

### Cards / Containers
- **Packet stage:** 4:5 aspect on `stage`, `sobre` radius, no border, no shadow.
- **Stage panel:** `stage` fill, `panel` radius, 20–24px padding, hairline-divided rows inside (zone result, blocked-region notice, pricing terms).
- **Plan cards:** `panel` radius with a hairline ring. The highlighted plan gets a 2px green ring.
- **Hairline card** (`card-tinta`): paper with a 1px border and 18px radius, flat. It is the app's main card.

### Inputs / Fields
- **Style:** 44px tall, `field` radius, 1px `input` stroke, paper fill, 14px side padding. Base size 16px on mobile (prevents iOS zoom), 14px from `md`.
- **Focus:** the border turns ink, with a 3px ring at 25% green. The caret is green.
- **Error / Disabled:** destructive border with a 20% destructive ring. Disabled fields are 50% opacity.

### Search Pill (signature)
The Airbnb-style segmented search is the landing's primary action. It is a paper pill with a 6px inset and the one soft shadow. It holds two select segments (Región, Comuna), each a full-pill hit area with a 12px semibold label over a 15px value, separated by a 32px hairline. A green `lg` "Ver mi semana" button with a search icon closes it. A segment hovers to muted fill. On mobile the segments stack inside a 28px-radius card and the button goes full width. The result appears below in a stage panel: comuna title, the display month in green, and task rows with ink icon circles.

### Navigation
- **Top bar:** brand mark (32px disc on stage) and "GardenFood" in 17px bold at −0.03em tracking. Links are 40px pills in 14px medium at 80% ink, turning full ink on hover. The guest CTA is a small ink pill.
- **Bottom nav (app, below `lg`):** 64px cells with a 22px icon and an 11px label. The active cell gets a 2px green bar on top, a green icon and a heavier stroke. Translucent paper with blur, respecting the safe area.
- **Footer:** stage band with 14px muted links on 36px rows and 13px semibold column heads.

### App chrome (native feel)
The authenticated app behaves like an installed app, not a website. These are the shared pieces; screens don't roll their own.
- **Page header** (`PageHeader`): one H1 per screen in `font-heading` 600, 24px → 28px, tight tracking, with a muted lead capped at the reading measure and an optional actions slot on the right. Screens with a custom header use `claseTituloPagina` / `claseBajadaPagina` so the sizes match.
- **Dialogs:** `default` is the short centred dialog for brief notices. `panel` is for long or loading content. On a phone it is a bottom sheet (full width, 26px top radius, slides up, respects the safe area). From `sm` it is a centred window. The header stays fixed with a hairline under it, and the scroll lives in `DialogBody` with the thin `scrollbar-fino` bar. Add `fill` when the content loads in stages or has tabs, so its height never changes.
- **Confirmations** (`useConfirmar`): never `window.confirm`. A short centred dialog whose confirm button names the action ("Eliminar huerto"). Destructive actions get a solid red button.
- **Loading:** never loose "Cargando…" text. Every async block shows a `Skeleton` with the shape and height of the content it becomes. Dashboard routes have `loading.tsx` (`PantallaCargando`), so tapping the bottom nav responds instantly.
- **Touch:** no browser tap highlight, no link callout on buttons, tabs or nav items, and no page rubber-band when installed. Nav items sink on press. Static cards have no hover state.
- **Segmented toggles:** a pill track with the selected segment in ink, not green. Green stays for the one primary action.
- **Cards:** the base `Card` radius is `sobre` (rounded-2xl); screens don't override it.

### Seed Packet / Sobre (signature)
The species unit everywhere. It shows the photo on the stage, mounted according to the catalogue's classification:
- **recorte:** isolated fruit, `object-contain` with 12% padding and multiply blend.
- **campo:** photo with its own background, full bleed with `object-cover`. The number moves into a paper pill so it stays legible.
- **ninguna:** the current photo doesn't show the fruit. The stage stays clean with a faint leaf glyph.

The number 01–30 sits top-left in display type, following the catalogue's group order. Below come the name (15–16px semibold), the meta line (group · difficulty · harvest) and a mini 12-column strip: 4px bars, ink at 70% for harvest months, and a taller 8px green bar for the current month.

### 12-Month Strip / TiraMeses (signature)
The back of the packet and the system's structural band. It is a fixed 12-column table of month initials. The current month is a 20px green disc with white text. Rows (Poda in ink, Flor in ink at 35%, Cosecha in green) are 8px pill bars on a muted track. Marks in months already past drop to 45% opacity: the month that is happening takes the accent, and what's spent recedes. Always 12 equal columns at the same measure. Never compress or re-scale it per context.

## Do's and Don'ts

### Do:
- **Do** use green for exactly one primary action per view and for the current month. Make secondary actions ink pills and tertiary actions outline pills.
- **Do** set every fruit photo on `stage` and mount it by its catalogue class (recorte, campo, ninguna).
- **Do** use the species' fixed catalogue number (01–30, zero-padded, tabular) wherever the species appears.
- **Do** set public H1s and section heads in the `display` voice: Archivo at 68% width, 800, uppercase, line-height 0.88.
- **Do** keep touch targets at 44px or more (fields, select triggers, tabs on mobile, `lg` buttons, bottom-nav cells).
- **Do** keep paragraphs at about 62–75ch or less, with `text-wrap: pretty` on `p`, `li` and `dd`.
- **Do** separate content with 1px hairlines, stage bands or full-bleed ink bands.
- **Do** put functional icons in 36px ink circles.
- **Do** check both themes. Every role has a `.dark` token.

### Don't:
- **Don't** put eyebrows or kickers above headings.
- **Don't** use gradient text, gradient fills or tinted decorative sections.
- **Don't** put icons in coloured tiles.
- **Don't** add hard offset shadows, and don't add shadows to cards. The search pill is the only shadowed element.
- **Don't** use the `display` voice for app titles or body copy, and never set it at normal width.
- **Don't** use `cosecha` or the momento colours for CTAs or interface state.
- **Don't** change the 12-month strip's column count or measure.
- **Don't** use Geist Mono outside code.

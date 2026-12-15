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

<!-- impeccable:design-map -->
Name: GardenFood
Colors: primary: primary #0a7d3e; tertiary: cosecha oklch(0.58 0.12 45); neutral: ink #111111; primary: dark-primary #3ccf74; tertiary: momento-0 oklch(0.55 0.12 78) (+12 more in the sidecar)
Fonts: Archivo (display, display-section, headline, title, lead, body, label); Geist Mono (mono)
Spacing: gutter-mobile 16px, gutter-tablet 24px, gutter-desktop 40px, stack 12px, group 28px, block 40px, section 64px, section-lg 96px
Radius: base 12px, field 16.8px, sobre 21.6px, panel 26.4px, hero-sobre 32px, pill 9999px
North Star: "El Sobre de Semillas"
Rules:
- The One Green Rule. Green is the single interface accent.
- The Photo Colours the Page Rule. The interface adds no decorative colour: no tinted sections, no coloured icon tiles, no gradients.
- The Shout Only in Public Rule. The `display` voice is for big moments on public pages: H1s, section heads, proof statements and catalogue numbers.
- The No Kicker Rule. No eyebrow or kicker label sits above a heading.
- The Measure Rule. Paragraphs stay at or below about 62–75ch (observed caps 34–62ch).
- The One Soft Shadow Rule. Exactly one element carries a shadow: the search pill.
- The Press, Don't Lift Rule. Buttons scale to 0.97 on press.
Elevation:
- Search pill: 0 0 0 1px rgb(0 0 0 / 0.02), 0 2px 6px rgb(0 0 0 / 0.04), 0 4px 8px rgb(0 0 0 / 0.08)
Don't:
- Don't put eyebrows or kickers above headings.
- Don't use gradient text, gradient fills or tinted decorative sections.
- Don't put icons in coloured tiles.
- Don't add hard offset shadows, and don't add shadows to cards.
- Don't use the `display` voice for app titles or body copy, and never set it at normal width.
- Don't use `cosecha` or the momento colours for CTAs or interface state.
- Don't change the 12-month strip's column count or measure.
- Don't use Geist Mono outside code.
Do:
- Do use green for exactly one primary action per view and for the current month.
- Do set every fruit photo on `stage` and mount it by its catalogue class (recorte, campo, ninguna).
- Do use the species' fixed catalogue number (01–30, zero-padded, tabular) wherever the species appears.
- Do set public H1s and section heads in the `display` voice: Archivo at 68% width, 800, uppercase, line-height 0.88.
- (+5 more)
Full: .impeccable/design-full.md (read a section when you need its detail)

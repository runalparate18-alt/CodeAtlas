---
name: "CodeAtlas Precision Dark"
description: "A deep-navy developer SaaS design system with crisp blue and violet accents, structured elevation tiers, and technical typography for AI-assisted code intelligence."
---

## Overview

CodeAtlas is an AI-powered GitHub repository assistant built for software engineers who need to orient themselves in unfamiliar codebases quickly. The visual language draws from modern developer tools—Linear, Vercel, and GitHub—combining a calm, low-glare deep navy canvas with high-contrast typography, subtle hairline borders, and restrained blue and violet accents.

The interface prioritizes clarity, scanability, and developer ergonomics over decorative flourishes. Every surface, badge, and code block is tuned for extended reading sessions.

## Colors

The palette is anchored in a deep navy-charcoal surface hierarchy (`#060E20` to `#2D3449`) that avoids pure `#000000` to prevent text halation. Subtle electric blue (`#ADC6FF` / `#4D8EFF`) drives primary actions and focus states, while muted violet (`#D0BCFF` / `#571BC1`) highlights AI synthesis, RAG retrieval indicators, and secondary badges. Semantic status tokens (`success`, `warning`, `error`, `info`) are reserved strictly for repository indexing states, validation feedback, and system alerts.

```yaml
colors:
  primary: "#ADC6FF"
  on-primary: "#002E6A"
  primary-container: "#4D8EFF"
  on-primary-container: "#001C46"
  secondary: "#D0BCFF"
  on-secondary: "#3C0091"
  secondary-container: "#571BC1"
  on-secondary-container: "#E9DDFF"
  tertiary: "#FFB786"
  on-tertiary: "#502400"
  tertiary-container: "#DF7412"
  on-tertiary-container: "#351600"
  success: "#34D399"
  on-success: "#022C22"
  success-container: "#064E3B"
  on-success-container: "#A7F3D0"
  warning: "#FBBF24"
  on-warning: "#451A03"
  warning-container: "#78350F"
  on-warning-container: "#FDE68A"
  info: "#60A5FA"
  on-info: "#082F49"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  background: "#0B1326"
  on-background: "#DAE2FD"
  surface: "#0B1326"
  surface-dim: "#0B1326"
  surface-bright: "#31394D"
  surface-container-lowest: "#060E20"
  surface-container-low: "#131B2E"
  surface-container: "#171F33"
  surface-container-high: "#222A3D"
  surface-container-highest: "#2D3449"
  on-surface: "#DAE2FD"
  surface-variant: "#424754"
  on-surface-variant: "#C2C6D6"
  outline: "#8C909F"
  outline-variant: "#424754"
  inverse-surface: "#DAE2FD"
  inverse-on-surface: "#283044"
  inverse-primary: "#005AC2"
  shadow: "#000000"
  scrim: "#000000"
```

## Typography

CodeAtlas pairs **Red Hat Display** for geometric, authoritative headings with **Instrument Sans** for crisp, high-legibility UI copy and **Spline Sans Mono** for repository slugs, file paths, line numbers, and syntax-highlighted code snippets. All numeric metrics, file counts, and timestamps use `tabular-nums` to preserve vertical alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 60px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Red Hat Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a persistent `240px` left sidebar shell on desktop (`lg:` and above) paired with a fluid main workspace constrained to `1200px` max-width for content-heavy views (Dashboard, Chat History, Settings) and full-height split panes for the AI Chat and Source References views. On mobile viewports, the sidebar collapses into a compact top bar with a slide-over navigation drawer. All spacing adheres to a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is communicated primarily through tonal surface stepping (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) combined with crisp `1px` hairline borders (`outline-variant` at subtle contrast) and soft, low-opacity ambient shadows (`0 8px 24px -4px rgba(0, 0, 0, 0.35)`). Avoid heavy drop shadows or frosted glass blurs on data cards.

## Shapes

Corners are cleanly rounded to feel modern and approachable without looking playful. Cards and panels use `12px` (`rounded-md`), buttons and inputs use `8px` (`rounded`), and status badges or pills use `9999px` (`rounded-full`). Nested elements inside a padded card step down one radius level (`rounded` inside `rounded-md`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Hover states, active sidebar transitions, and button presses resolve in `120ms` (`state-change`), while panels and drawers enter over `220ms` with a smooth decelerating curve (`surface-enter`). Only `transform`, `opacity`, and color properties are animated.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is direct, technical, and concise—written for working software engineers. Use sentence case for headings, buttons, and navigation labels. Name actions with specific verbs (`Index Repository`, `Ask CodeAtlas`, `Create Account`) rather than generic labels (`Submit`, `OK`). Status indicators pair color with an explicit label (`Indexed`, `Indexing`, `Pending`, `Failed`). Timestamps use relative format for recent items (`14m ago`, `2h ago`) and short dates for history (`Dec 3, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

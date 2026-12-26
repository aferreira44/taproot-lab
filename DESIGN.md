---
name: "Taproot Lab — Bitcoin Design"
description: "A clean, accessible design system following the Bitcoin Design Guide for an interactive Taproot & Descriptors learning lab."
---

## Overview

Taproot Lab is a 100% client-side educational tool that follows the **Bitcoin Design Guide** principles: minimal expression for technical focus, plain language, progressive disclosure, and high-contrast legibility.

The visual language pairs neutral crisp surfaces (`#FAFAFA` light / `#121212` dark) with **Bitcoin Orange (`#F7931A`)** as the signature accent, **Inter** for interface typography, and **JetBrains Mono** for cryptographic primitives. Light and dark modes follow the user's system preference automatically without a manual toggle.

## Colors

Following the Bitcoin Design Guide, neutral grays and pure white cards keep focus on cryptographic data, while Bitcoin Orange (`#F7931A`) is used purposefully for primary actions, active states, and the canonical 14°-slanted Bitcoin mark. Accessible deep orange (`#8C4F00` light / `#FFB874` dark) ensures WCAG AA contrast for text and links, while blue (`#0055C7` light / `#B0C6FF` dark) highlights avalanche diffs and `Why` guide links.

```yaml
colors:
  light:
    primary: "#8C4F00"
    on-primary: "#FFFFFF"
    primary-container: "#F7931A"
    on-primary-container: "#1A1200"
    secondary: "#0055C7"
    on-secondary: "#FFFFFF"
    secondary-container: "#E0EBFF"
    on-secondary-container: "#002D6F"
    tertiary: "#00658F"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#D6F0FF"
    on-tertiary-container: "#00344C"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAFAFA"
    on-background: "#171717"
    surface: "#FAFAFA"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F4F5"
    surface-container: "#E4E4E7"
    surface-container-high: "#D4D4D8"
    on-surface: "#171717"
    on-surface-variant: "#52525B"
    outline: "#71717A"
    outline-variant: "#E4E4E7"
  dark:
    primary: "#FFB874"
    on-primary: "#4B2800"
    primary-container: "#F7931A"
    on-primary-container: "#1A1200"
    secondary: "#B0C6FF"
    on-secondary: "#002D6F"
    secondary-container: "#003F9A"
    on-secondary-container: "#E0EBFF"
    tertiary: "#86CFFF"
    on-tertiary: "#00344C"
    tertiary-container: "#004C6D"
    on-tertiary-container: "#D6F0FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121212"
    on-background: "#F4F4F5"
    surface: "#121212"
    surface-container-lowest: "#1A1A1A"
    surface-container-low: "#242424"
    surface-container: "#2E2E2E"
    surface-container-high: "#3A3A3A"
    on-surface: "#F4F4F5"
    on-surface-variant: "#A1A1AA"
    outline: "#71717A"
    outline-variant: "#2E2E2E"
```

## Typography

Aligned with the Bitcoin UI Kit: **Inter** for clear, accessible headings, labels, and body copy, paired with **JetBrains Mono** for hexadecimal, mnemonic, derivation path, bech32m, and descriptor values. All numeric readouts use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-sm:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The layout is a **Single-Column Vertical Pipeline**, mobile-first and centered at a comfortable reading/inspection width (`max-w-3xl` / `768px`) on larger viewports. A strict 4px/8px base grid keeps controls, pipeline cards, and internal value rows aligned.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 16px
```

## Elevation & Depth

**Crisp Hairline** flat layering: no drop shadows, no glassmorphism, no backdrop blur. Hierarchy is established through subtle tonal steps (`surface` -> `surface-container-lowest` for cards -> `surface-container-low` for value wells and code blocks) paired with `1px` `outline-variant` borders.

## Shapes

Restrained technical corners: `8px` for pipeline cards and the main control panel, `6px` for buttons, segmented pills, and input fields, and `4px` for inline badges and bit-grid cells.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and functional. Interactive state changes land in `100ms`, expandable `Steps`/`Code` panels open cleanly, and avalanche diff highlights fade smoothly over `2000ms` (disabled under `prefers-reduced-motion`).

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  panel-expand:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  avalanche-fade:
    duration: 2000ms
    delay: 200ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tone:** Direct, technical, and beginner-friendly without jargon overload.
- **Capitalisation:** Sentence case for all labels, tabs, and headings; exact lowercase/bech32m/descriptor syntax for cryptographic outputs.
- **Zero-noise rule:** Never place long prose explanations, glossaries, or marketing banners on `/`. Conceptual explanations live behind the subtle `Why` link on each card.
- **Action labels:** Concrete verbs (`Regenerate`, `Flip 1 bit`, `Copy`, `Reveal xprv`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

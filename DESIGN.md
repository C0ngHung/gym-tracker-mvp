---
version: alpha
name: Gym Floor
description: Single dark theme for a one-handed, sweaty-thumb workout logger that scales up to a desktop weekly review.
colors:
  background: "#0D1117"
  surface: "#151B23"
  surface-raised: "#1E2631"
  border: "#2A3441"
  border-strong: "#6E7F91"
  on-surface: "#EEF2F6"
  on-surface-muted: "#9AA8B7"
  accent: "#34D399"
  accent-pressed: "#10B981"
  on-accent: "#04130C"
  timer: "#FBBF24"
  on-timer: "#0D1117"
  danger: "#FB7185"
  on-danger: "#0D1117"
  danger-surface: "#2C1519"
typography:
  numeric-timer: { fontFamily: Be Vietnam Pro, fontSize: 56px, fontWeight: 700, lineHeight: 1, letterSpacing: -0.02em, fontFeature: "'tnum' 1" }
  numeric-lg: { fontFamily: Be Vietnam Pro, fontSize: 32px, fontWeight: 700, lineHeight: 1.1, fontFeature: "'tnum' 1" }
  numeric-md: { fontFamily: Be Vietnam Pro, fontSize: 20px, fontWeight: 600, lineHeight: 1.2, fontFeature: "'tnum' 1" }
  headline-lg: { fontFamily: Be Vietnam Pro, fontSize: 28px, fontWeight: 700, lineHeight: 1.25 }
  headline-md: { fontFamily: Be Vietnam Pro, fontSize: 22px, fontWeight: 700, lineHeight: 1.3 }
  title: { fontFamily: Be Vietnam Pro, fontSize: 18px, fontWeight: 600, lineHeight: 1.35 }
  body-lg: { fontFamily: Be Vietnam Pro, fontSize: 17px, fontWeight: 400, lineHeight: 1.5 }
  body-md: { fontFamily: Be Vietnam Pro, fontSize: 15px, fontWeight: 400, lineHeight: 1.5 }
  body-sm: { fontFamily: Be Vietnam Pro, fontSize: 13px, fontWeight: 400, lineHeight: 1.5 }
  label-lg: { fontFamily: Be Vietnam Pro, fontSize: 16px, fontWeight: 600, lineHeight: 1.25 }
  label-md: { fontFamily: Be Vietnam Pro, fontSize: 14px, fontWeight: 600, lineHeight: 1.25 }
  label-sm: { fontFamily: Be Vietnam Pro, fontSize: 12px, fontWeight: 600, lineHeight: 1.25, letterSpacing: 0.02em }
rounded:
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.lg}"
    height: 56px
    padding: 16px
  button-primary-pressed:
    backgroundColor: "{colors.accent-pressed}"
    textColor: "{colors.on-accent}"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.lg}"
    height: 48px
    padding: 16px
  button-danger:
    backgroundColor: "{colors.danger-surface}"
    textColor: "{colors.danger}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.lg}"
    height: 48px
    padding: 16px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  card-raised:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  stepper-input:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface}"
    typography: "{typography.numeric-lg}"
    rounded: "{rounded.md}"
    height: 56px
  set-row-done:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.accent}"
    rounded: "{rounded.md}"
    height: 64px
  rest-timer-bar:
    backgroundColor: "{colors.timer}"
    textColor: "{colors.on-timer}"
    typography: "{typography.numeric-md}"
    rounded: "{rounded.lg}"
    height: 64px
  badge-progression:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 28px
    padding: 12px
  banner-warning:
    backgroundColor: "{colors.danger-surface}"
    textColor: "{colors.danger}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px
  tab-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-sm}"
    height: 64px
---

# Gym Floor

## Overview
A product UI used between sets, in bad light, with chalk or sweat on the thumb. Everything is designed for the **one-handed bottom half of a 375–430 px screen**: the thing you tap most (**Hoàn thành hiệp**) is the biggest thing on screen, numbers are huge and tabular, and nothing important lives in the top corners.

The visual language is **athletic and flat**: blue-slate canvas, one emerald accent, and a strict colour budget — emerald means "do this / done", amber means "resting", rose-red means "careful". No gradients, no glow, no glassmorphism, no purple. Inspiration (from the `design-spec` collection descriptions, not copied): Nike's monochrome athletic restraint and Spotify / Shopify's vivid green on dark.

**One theme only.** The same dark tokens are used on phone and desktop; desktop just gets a wider grid for the weekly review. There is no light mode and no system-theme switching, so contrast is verified once (see Colors).

Language: UI copy is Vietnamese; exercise names stay in English with the Vietnamese cue alongside (`Incline Dumbbell Press — Đẩy tạ đơn ghế nghiêng 25–30°`).

## Colors
- **Background (#0D1117):** App canvas, a soft blue-slate rather than pure black.
- **Surface (#151B23) / Surface Raised (#1E2631):** Cards, then inputs and nested items. Depth comes from these tonal steps, not shadows.
- **Border (#2A3441):** Decorative dividers only. Never the sole boundary of an interactive control.
- **Border Strong (#6E7F91):** Boundary for inputs, steppers, checkboxes and outlined controls (≥ 3:1 against every surface).
- **On Surface (#EEF2F6) / Muted (#9AA8B7):** Primary and secondary text.
- **Accent (#34D399):** The single primary action per screen, completed sets, progression badges, active tab. Pressed state `#10B981`.
- **Timer (#FBBF24):** Reserved for the rest timer and anything time-boxed (Zone 2 timer). Not used for anything else.
- **Danger (#FB7185) on Danger Surface (#2C1519):** Safety warnings (Weighted Dips sternum/shoulder), data-loss confirmations, backup-overdue banner.

### Contrast matrix (WCAG 2.x, computed, all pairs used in the UI)
| Foreground | Background | Ratio | Result |
|---|---|---|---|
| on-surface | background / surface / surface-raised | 16.82 / 15.39 / 13.56 | AAA |
| on-surface-muted | background / surface / surface-raised | 7.80 / 7.14 / 6.29 | AAA / AAA / AA |
| accent | background / surface / surface-raised | 9.84 / 9.01 / 7.93 | AAA |
| on-accent | accent / accent-pressed | 9.90 / 7.50 | AAA |
| timer | background / surface | 11.34 / 10.37 | AAA |
| on-timer | timer | 11.34 | AAA |
| danger | background / surface / danger-surface | 7.03 / 6.43 / 6.35 | AAA / AA / AA |
| on-danger | danger | 7.03 | AAA |
| border-strong (UI boundary, needs 3:1) | background / surface / surface-raised | 4.60 / 4.21 / 3.71 | pass |
| border (decorative only) | background | 1.50 | not for controls |

Rule: any new text/surface pairing must be added here with its computed ratio; text needs ≥ 4.5:1, control boundaries and icons ≥ 3:1.

## Typography
**Be Vietnam Pro**, self-hosted (`@fontsource/be-vietnam-pro`, weights 400/600/700) so Vietnamese diacritics render correctly and offline. Line-heights are ≥ 1.25 for labels and 1.5 for body to stop stacked Vietnamese diacritics clipping. All kg / reps / RIR / timer numerals use `font-variant-numeric: tabular-nums` so digits do not jitter while the timer counts. Minimum text size is 12 px (labels only); cues and notes are 13 px+.

## Layout
- 4-pt spacing scale; **16 px side gutter** on mobile; content max-width 480 px centred for the session runner on large screens, up to 1120 px for Review / Body (2–3 column grid).
- **Thumb zone:** primary actions and the rest-timer bar sit at the bottom, above the tab bar. Header carries only title and a back/overflow button.
- **Touch targets ≥ 48 × 48 px** (primary "Hoàn thành hiệp" ≥ 56 px tall, full width), ≥ 8 px between adjacent targets.
- Bottom tab bar (Hôm nay · Cân nặng · Đánh giá · Cài đặt), 64 px + `env(safe-area-inset-bottom)`; the sticky rest-timer bar stacks directly above it.
- Layout must have no horizontal scroll at 375 px.

## Elevation & Depth
Flat. Depth = tonal surface steps (background → surface → surface-raised) plus 1 px `border` hairlines. No box-shadows, no blur, no translucency. Sticky bars are separated by a 1 px top border.

## Shapes
Rounded rectangles: 16 px for cards and primary buttons, 12 px for inputs and rows, 8 px for small chips/checkboxes, full-round only for badges and the timer ring. Do not mix sharp and rounded corners in one view.

## Components
- **Button primary:** one per screen, emerald, full-width in the runner, 56 px. **Secondary:** raised surface, 48 px. **Danger:** only for destructive/safety actions (import-replace confirm).
- **Stepper input (kg / reps / RIR):** −/＋ buttons (48 px) flanking a numeric field (`inputmode="decimal"`), kg step 2.5 by default (1 for dumbbells, 1.25 for weighted bodyweight, matching the smallest progression jumps; hold-to-repeat), reps/RIR step 1, kg floor 0 (0 is a valid added load for bodyweight lifts). Pre-filled from last session's matching set; prefilled values shown in muted style until edited. **Layout rule (verified in the real runner at 375 px, enforced by an e2e clipping check):** every stepper gets its own full-width row. A two-column layout looked fine in the isolated preview but leaves only ~33 px for the number once nested inside the card and editor, which clipped "10". Reps are capped at 99 and RIR at 5. Never place a stepper in a half-width column.
- **Set row:** `Hiệp n` label, kg, reps, RIR, complete toggle; completed rows turn accent-coloured text on `surface`. Unilateral sets render two rows (weak side first) with an "Đổi bên" hint.
- **Exercise card:** English name (title) + Vietnamese cue line, `Sets × Reps · Nghỉ · RIR` chips, collapsible technical cues (closed by default), "Xem video" external link, variant switcher segmented control.
- **Superset card:** 7A and 7B stacked in one bordered card with an "A → B" connector and a "Tiếp theo: 7B" line.
- **Rest-timer bar:** amber, sticky above the tab bar, big tabular countdown, `−15s` / `+15s` / `Bỏ qua` buttons; never a modal, never blocks set entry. Expired state reads `Hết giờ nghỉ · quá Xs`.
- **Progression badge:** emerald pill `Tăng tạ: +2.5 kg` on the exercise card header.
- **Warning banner:** danger-surface block with an icon + text (never colour alone), e.g. Dips and "tập quá 2 ngày liên tiếp".
- **Charts:** hand-rolled SVG lines; series distinguished by marker shape and direct labels in addition to colour; accent for the primary series, `on-surface-muted` for reference lines.

## Do's and Don'ts
- Do keep emerald for the single most important action or "done" state per screen.
- Do show numbers big and tabular; show units (kg, lần, giây) in muted text next to them.
- Do pair every colour signal (warning, done, resting) with an icon or text label.
- Don't use purple, gradients, glows, blur or drop shadows.
- Don't use `border` (1.52:1) as the only edge of an input or button.
- Don't put critical controls in the top 25 % of the screen on mobile.
- Don't autoplay or embed video; YouTube links open externally (`target="_blank" rel="noopener noreferrer"`).
- Don't add a light theme without updating the contrast matrix.

## Motion & Feedback
Motion is functional only: 120–160 ms ease-out for press and expand/collapse, respecting `prefers-reduced-motion` (then instant). Rest-timer end cue = short vibration pattern (Android) + short beep + a single amber flash of the bar (iOS fallback); it fires once and is never replayed when returning from background — it shows the expired state instead.

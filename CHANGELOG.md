# Changelog

All notable changes to `nuxt-guided-tour` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.5.1] - 2026-06-22

### Changed

- The tour popover (`TourOverlay`) now uses a **fixed body height**, so the modal
  — and the Skip/Back/Next footer — is the same size on every step. Taller steps
  scroll inside the body instead of growing the modal, so the "Next" button no
  longer moves between steps and can be clicked repeatedly without repositioning
  the pointer. Tunable via the new `--tour-popover-body-height` CSS variable
  (default `9rem`; set `auto` to restore content-based sizing).

## [0.5.0] - 2026-06-22

First npm release to include the composable rename and the fixes that landed
after 0.4.1. Also updates the toolchain to current releases and ships the
remediations from a full security audit (documented in the README).

### Changed

- **The tour composable is now auto-imported as `useGuidedTour`** (previously
  `useTour`) to avoid colliding with `@nuxt/ui` v4's built-in `useTour`, which
  has a different, incompatible API. The exported symbol is unchanged, so
  `import { useTour } from 'nuxt-guided-tour/composables'` still works, and the
  auto-import name is configurable via `guidedTour.composableName` (set to
  `false` to disable the auto-import).
  - **Migration:** rename auto-imported `useTour(...)` calls to
    `useGuidedTour(...)`, or set `guidedTour: { composableName: 'useTour' }` in
    `nuxt.config.ts` if you are not on `@nuxt/ui` v4.
- `@nuxt/ui` is now an **optional** peer dependency — only the bundled `Tour*`
  components need it. Bring your own popover/dialog and the composable works
  without it.
- Refreshed the dev / sample / docs toolchain to current releases: Nuxt 4.4,
  `@nuxt/ui` 4.9, `@vueuse/core` 14.3, Tailwind CSS 4.3, `@nuxt/content` 3.14.
  The **published** module keeps permissive `@nuxt/kit` / `@nuxt/schema` floors
  (`>=3.17.0`) so it continues to support both Nuxt 3 and Nuxt 4.

### Added

- **Keyboard focus trap** in the Welcome, Intro, and Overlay dialogs. Tab and
  Shift+Tab now cycle within the open dialog instead of escaping to the page
  behind it, completing the WCAG 2.1 AA dialog behaviour the components already
  documented.
- Expanded the sample site into an 11-step tour that demonstrates varied popover
  positions, a `tip` line, and an inline `shortcuts` list, plus a new
  quick-stats section.

### Security

A full red/blue-team audit was performed; findings and remediations are
documented in the README "Security" section.

- **CSS injection (Medium).** `highlightColor` / `highlightColorBright` are now
  validated against a strict CSS-color allowlist before being interpolated into
  the inline `<style>` block. Previously a value piped in from untrusted
  build-time config could break out of the `:root{}` rule and inject arbitrary
  CSS.
- **Unhandled `SyntaxError` (Medium).** `document.querySelector(step.target)` is
  now wrapped so a malformed or untrusted selector degrades gracefully instead
  of throwing — which previously dropped the highlight ring and screen-reader
  announcement and surfaced as an unhandled rejection on every navigation.
- **External resource load (Low).** The Welcome `logoUrl` is restricted to safe
  URL schemes (http(s), protocol-relative, root/relative, `data:image`).
- **Supply chain.** Pinned transitive `esbuild` to `>=0.28.1` via a pnpm
  override, clearing the one low-severity advisory in the docs toolchain.
  `pnpm audit --prod` now reports no known vulnerabilities.

### Fixed

- Removed a dead, inconsistent color fallback (`#7c3aed`) in the module's color
  injection; the documented green default (`#22c55e`) is now the single source
  of truth.
- Set the `<html lang>` attribute reliably via `useHead`, and removed a double
  space in the rendered `<html>` tag.
- Sample: intro-slide copy described the highlight ring as "orange" — it is
  green. Corrected.
- Sample README referenced `useTour()` and the deep
  `nuxt-guided-tour/dist/runtime/types` import path; corrected to
  `useGuidedTour()` and `nuxt-guided-tour/types`.

## [0.4.1] - 2026-02-24

- Last release published before this changelog was introduced. Earlier `0.x`
  versions (`0.1.0`–`0.4.1`, all 2026-02-24) auto-imported the composable as
  `useTour`; see the 0.5.0 migration note above.

[0.5.0]: https://github.com/ICJIA/nuxt-guided-tour/releases/tag/v0.5.0
[0.4.1]: https://www.npmjs.com/package/nuxt-guided-tour/v/0.4.1

# Fractional AI Consultant — Playwright UI & Design Validation

> **Requirement:** Build an automation solution using Playwright to validate UI and design consistency of the Fractional AI Consultant Home Page by comparing it with a reference Figma design. This task focuses on real-world UI testing, not just functional checks.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Step 1 — Clone the repository](#2-step-1--clone-the-repository)
3. [Step 2 — Install dependencies](#3-step-2--install-dependencies)
4. [Step 3 — Install browser binaries](#4-step-3--install-browser-binaries)
5. [Step 4 — (Optional) Fetch Figma design tokens](#5-step-4--optional-fetch-figma-design-tokens)
6. [Run the tests](#6-run-the-tests)
7. [View the test report](#7-view-the-test-report)
8. [Project structure](#8-project-structure)
9. [How the tests are organised](#9-how-the-tests-are-organised)
10. [What each utility does](#10-what-each-utility-does)
11. [Requirement → Implementation mapping](#11-requirement--implementation-mapping)
12. [Screenshots and output files](#12-screenshots-and-output-files)

---

## 1. Prerequisites

| Tool | Minimum version |
| :--- | :--- |
| Node.js | 18.x or higher |
| npm | 9.x or higher |
| Git | any recent version |

---

## 2. Step 1 — Clone the repository

```bash
git clone <repository-url>
cd FractionalAI
```

---

## 3. Step 2 — Install dependencies

```bash
npm install
```

This installs Playwright, TypeScript, pixelmatch (for pixel diffing) and pngjs (for image processing).

---

## 4. Step 3 — Install browser binaries

```bash
npx playwright install chromium
```

Only Chromium is needed. The test config targets a 1440 × 1200 viewport to match the Figma design dimensions.

---

## 5. Step 4 — Environment Setup & Figma Tokens

> **Requirement:** Use the Figma API to fetch fonts, colors, baseline images, and layout details from the design file.

### Environment Setup (`.env`)

1. Copy the sample environment file to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and add your Figma Personal Access Token:
   ```env
   FIGMA_TOKEN=your_figma_personal_access_token_here
   FIGMA_FILE_KEY=JHx2EM4RWOzKBlexFxA9Xe
   ```

#### How to get a Figma token:
1. Log in to Figma → click your avatar → **Settings**
2. Scroll to **Personal access tokens** → click **Generate new token**
3. Copy the token and paste it into `.env`

---

### Fetch Design Tokens & Download Official Figma Baselines

Once `.env` is configured:

```bash
# Fetch Figma typography and color design tokens
npm run fetch-figma

# (Optional) Download official 1x Figma baseline PNG images directly from Figma REST API
npx tsx tests/scripts/download-figma-baselines.ts
```

If you skip this step, the tests still run using local design tokens and baselines.

---

## 6. Run the tests

> **Requirement:** The site is protected by HTTP Basic Auth (ID: `iamdev`, Password: `letmein`). Tests must handle this automatically.
> **Implementation:** Credentials are set in `playwright.config.ts` under `httpCredentials`. Playwright sends them on every request — no manual login step is needed.

### Run everything

```bash
npm test
```

### Run with the browser visible

```bash
npm run test:headed
```

### Run by validation type (across all sections)

```bash
npm run test:visual       # visual regression — pixel diff vs Figma baseline
npm run test:typography   # font-size, font-weight, color per element
npm run test:semantic     # H1 → H2 → H3 heading hierarchy
npm run test:buttons      # button background, text color, border-radius
npm run test:layout       # section padding, overflow, alignment
```

### Run by section name

```bash
npm run test:header       # Header section only
npm run test:hero         # Hero section only
npm run test:footer       # Footer section only

# Or use the Playwright --grep flag for any section:
npx playwright test --grep "Why Choose"
npx playwright test --grep "Cost Comparison"
npx playwright test --grep "FAQ"
npx playwright test --grep "CTA"
```

---

## 7. View the test report

### A. Custom UI & Design Validation HTML Report (Requirement Formatted)

```bash
npm run report:ui
```

This generates `reports/ui-design-validation-report.html`, a dedicated HTML report structured in the **exact order required by the assignment specification**:
1. **Section-wise Comparison**: Side-by-side Baseline PNG, Actual Live Screenshot, and Highlighted Pixelmatch Diff PNG for all sections.
2. **Summary Table**: Section-by-section match/mismatch status and layout notes.
3. **Typography Comparison**: Figma design tokens vs actual live UI font size, font weight, and color.
4. **Semantic Tag Comparison**: H1 → H2 → H3 heading hierarchy verification.
5. **Observations**: Dynamic layout handling, sticky header top-cropping, accordion handling, and limitations.

> **How to open:** Open [reports/ui-design-validation-report.html](file:///c:/YT/UI-Design-Validation-using-Playwright/reports/ui-design-validation-report.html) directly in any web browser, or run `start reports/ui-design-validation-report.html` (Windows) / `open reports/ui-design-validation-report.html` (macOS).

---

### B. Standard Playwright HTML Report

```bash
npm run report
```

Opens the standard interactive Playwright HTML report in your browser showing test execution traces, console logs, and failure screenshots.

---

## 8. Project structure

```
FractionalAI/
├── playwright.config.ts          # Playwright config — baseURL, viewport, credentials
├── package.json                  # npm scripts and dependencies
│
├── tests/
│   ├── e2e/
│   │   └── landing-page.spec.ts  # All test cases (13 sections × 5 test types)
│   │
│   ├── pages/
│   │   └── landing-page.ts       # Section locators — one per page section, built from real DOM IDs
│   │
│   ├── utils/
│   │   ├── visual-comparator.ts  # Captures actual screenshot, diffs against baseline, saves diff image
│   │   ├── typography-checker.ts # Reads font-size, weight, color via getComputedStyle
│   │   ├── semantic-checker.ts   # Validates H1/H2/H3 heading hierarchy and non-empty text
│   │   ├── component-checker.ts  # Validates button background, text color, border-radius
│   │   ├── layout-checker.ts     # Validates section spacing, horizontal overflow, heading alignment
│   │   ├── section-checker.ts    # Header-specific: logo alignment, nav links, footer content
│   │   ├── figma-client.ts       # Fetches and parses design tokens from Figma REST API
│   │   ├── report-generator.ts   # Writes validation results to reports/section-report.json
│   │   └── typography-helper.ts  # Legacy helper (retained for reference)
│   │
│   ├── scripts/
│   │   └── fetch-figma-tokens.ts # One-time script: fetches Figma tokens and saves to tests/data/
│   │
│   └── data/
│       └── figma-design-tokens.json  # Populated by fetch-figma-tokens.ts
│
├── screenshots/
│   ├── baseline/                 # Figma design exports (one PNG per section) — source of truth
│   ├── actual/                   # Live site captures taken during each test run
│   └── diff/                     # Pixel-diff images with differences highlighted in red
│
├── reports/
│   ├── section-report.json       # Per-section validation results (visual diff % + layout checks)
│   └── playwright-html/          # Playwright HTML report
│
└── requirement/
    ├── instruction.md            # Original task requirement
    ├── plan.md                   # Implementation plan
    └── implementation-logs.md    # Session-by-session implementation notes
```

---

## 9. How the tests are organised

> **Requirement:** Divide the page into sections and validate each one.

The spec file (`tests/e2e/landing-page.spec.ts`) has **one `test.describe` block per section** — 13 in total. Each describe block contains **5 tests**:

| Test name | What it validates |
| :--- | :--- |
| `visual regression` | Pixel-diff of live screenshot vs Figma baseline export |
| `typography` | Font-size, font-weight and color of headings, paragraphs and buttons |
| `semantic structure` | H1/H2/H3 heading hierarchy, non-empty heading text |
| `buttons and components` | Button background color, text color, border-radius, consistency |
| `layout and spacing` | Section padding/margin, no horizontal overflow |

Sections covered:

1. Header
2. Hero
3. Why Choose a Fractional AI Consultant?
4. How Your AI Consultant Help Your Business Thrive
5. The Benefits of hiring from Fractional AI Consultant
6. Cost Comparison: Fractional Specialist vs. In-House Hire
7. At Fractional AI Consultant, we make hiring AI consultants accessible and affordable
8. What Agencies Do with AI Consultants After Hiring Them
9. Why hire from Fractional AI Consultant?
10. What to Expect When You Work with Us
11. Frequently Asked Questions
12. CTA
13. Footer

---

## 10. What each utility does

### `landing-page.ts` — Section locators

> Each section is identified by its real DOM ID taken directly from the browser DevTools (e.g. `section#banner`, `section#why-choose`). This makes locators stable and easy to update if the site changes.

### `visual-comparator.ts` — Visual regression

> **Requirement:** Capture baseline, capture actual, compare both, highlight differences.

- Captures a screenshot of the live section element (cropped to that element, not the full page)
- Reads the Figma baseline image from `screenshots/baseline/`
- If the dimensions differ, resizes the actual screenshot to match the baseline before comparing
- Uses **pixelmatch** to compare pixel-by-pixel and generate a red-highlighted diff image
- Saves results to `screenshots/actual/` and `screenshots/diff/`

### `typography-checker.ts` — Typography validation

> **Requirement:** Compare design vs actual UI — font size, font weight, font color for headings, paragraphs and buttons.

- Uses `window.getComputedStyle(element)` — the browser API that returns the final rendered CSS values after all stylesheets, variables and inheritance are resolved
- If Figma tokens are loaded, compares live font-size against design font-size with ±2px tolerance
- Works without Figma tokens — records live values for manual review

### `semantic-checker.ts` — Semantic tag validation

> **Requirement:** Check heading structure H1 → H2 → H3. Match design intent with actual HTML.

- `checkHeadingExists()` — verifies the expected heading level is present (e.g. if the design shows a section title, the HTML must use `<h2>`)
- `checkHeadingHierarchy()` — ensures H3 never appears without H2 in the same section
- `checkHeadingTextNotEmpty()` — verifies headings have visible text (empty headings break screen readers)

### `component-checker.ts` — Button and component validation

> **Requirement:** Validate background color, text color, border radius and consistency across sections.

- Reads CSS via `window.getComputedStyle(element)` for the final rendered values
- Checks that background is not transparent (button must be visually distinct)
- Checks border-radius consistency — all buttons should use at most 2 unique values

### `layout-checker.ts` — Layout and spacing

> **Requirement:** Validate section spacing (top/bottom), alignment, consistency across sections.

- `checkSectionSpacing()` — reads `paddingTop + marginTop` and `paddingBottom + marginBottom` via `getComputedStyle`. Minimum 20px threshold.
- `checkNoHorizontalOverflow()` — uses `boundingBox().width` to confirm the section does not exceed the viewport width (which would cause a horizontal scrollbar)
- `checkHeadingAlignment()` — reads `text-align` from the computed style

### `section-checker.ts` — Header and Footer specific checks

> **Requirement:** Logo alignment, menu structure, spacing between items, overall layout.

- `checkLogoAlignment()` — verifies the logo element is visible and positioned within the top 150px of the page
- `checkMenuStructure()` — finds all non-logo anchor tags in the header and checks they are visible with non-empty text
- `checkMenuItemSpacing()` — measures horizontal gap between nav items using `boundingBox()` and checks variance
- `checkFooterContent()` and `checkFooterLinks()` — footer-specific content and link checks

---

## 11. Requirement → Implementation mapping

| Requirement | Implementation |
| :--- | :--- |
| Website URL + HTTP Basic Auth | `playwright.config.ts` → `baseURL` + `httpCredentials` (username: `iamdev`, password: `letmein`) |
| Section-wise visual validation | `VisualComparator.captureSection()` called inside each section's `visual regression` test |
| Baseline images | Figma design exports placed in `screenshots/baseline/` — one PNG per section |
| Actual screenshots | Captured per-section element during each test run → `screenshots/actual/` |
| Diff images with differences highlighted | pixelmatch generates red-highlighted diff → `screenshots/diff/` |
| Header & Footer checks — logo, nav, spacing | `SectionChecker` utility: `checkLogoAlignment()`, `checkMenuStructure()`, `checkMenuItemSpacing()` |
| Typography validation — font-size, weight, color | `TypographyChecker.checkSection()` using `window.getComputedStyle()` |
| Figma design vs actual comparison | `TypographyChecker` loads `figma-design-tokens.json` and compares with ±2px tolerance |
| Semantic tag validation — H1 → H2 → H3 | `SemanticChecker`: `checkHeadingExists()`, `checkHeadingHierarchy()`, `checkHeadingTextNotEmpty()` |
| Button & component validation | `ComponentChecker`: `checkButtonStyles()`, `checkButtonConsistency()` |
| Layout & spacing validation | `LayoutChecker`: `checkSectionSpacing()`, `checkNoHorizontalOverflow()`, `checkHeadingAlignment()` |
| Figma API integration | `figma-client.ts` + `fetch-figma-tokens.ts` → `tests/data/figma-design-tokens.json` |
| Test report | Playwright HTML report (`npm run report`) + `reports/section-report.json` |

---

## 12. Screenshots and output files

After running the tests you will find:

| Path | Contents |
| :--- | :--- |
| `screenshots/baseline/*.png` | Figma design exports — **never modified by the tests** |
| `screenshots/actual/*.png` | Live site captures from the latest test run |
| `screenshots/diff/*.png` | Pixel-diff images — red pixels show where the live site differs from the design |
| `reports/ui-design-validation-report.html` | Custom UI & Design Validation HTML Report — open directly in browser or via `npm run report:ui` |
| `reports/section-report.json` | JSON: per-section visual diff % and layout check results |
| `reports/playwright-html/` | Playwright HTML report — open with `npm run report` |

### Diff image legend

- **Matching pixels** — shown as a dimmed version of the original
- **Different pixels** — highlighted in **red**
- A diff percentage of 0% means the live site is pixel-perfect against the Figma baseline
- The test fails when the diff exceeds **5%** (configurable via `DIFF_THRESHOLD` in `landing-page.spec.ts`)

---

## 13. QA Audit & Design Observations

For a full breakdown of design bugs, accessibility defects, and technical framework workarounds, see [BUGS_FOUND.md](file:///c:/YT/UI-Design-Validation-using-Playwright/BUGS_FOUND.md).

### Highlights:
1. **Figma Header Overlay Frame Bug**: In Figma, the header frame is `61px` high and overlaid on top of the Hero section. Capturing the live `<header>` DOM element (`160px` tall) caused aspect ratio distortion. Handled via specialized top-clipping logic in `VisualComparator.captureSection('Header')`.
2. **Missing Semantic H2 Tag**: The title in `<section class="benefits-hiring">` was built using a `<p class="title">` / `<div>` tag instead of an `<h2>` heading tag, breaking WCAG screen reader hierarchy.
3. **Header Height & Spacing Drift**: Live header renders at `160px` height vs. Figma baseline target of `61px`.
4. **Sticky Header Overlay on Content Sections**: Live `.faic-header` uses `position: fixed` / `sticky`, overlaying content section screenshots during scroll. Handled via `VisualComparator` DOM isolation so section actual captures match clean Figma design exports without header overlays.
5. **Fixed 1440px Width vs Height Drift & Dark/Light Background Inversions**: Even though both Figma exports and browser viewport run at fixed `1440px` width, section height drift (e.g. FAQ 1337px expanded vs 600px collapsed) and dark vs. light background theme inversions (e.g. Footer dark `#0c374a` vs. live white `#ffffff`) are flagged in bright red diff by `pixelmatch`. For full details and section examples, see [BUGS_FOUND.md](file:///c:/YT/UI-Design-Validation-using-Playwright/BUGS_FOUND.md).


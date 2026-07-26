# QA Audit Report: Design & Implementation Discrepancies

This document details all **design bugs, accessibility/semantic flaws, layout discrepancies, dark/light background workarounds, and technical framework handling** identified during the Playwright UI & Design Validation audit of the site (`https://qapractical1.sitepreviews.dev/`) against the reference Figma design (`JHx2EM4RWOzKBlexFxA9Xe`).

---

## 📌 Executive Summary & Key Visual Regression Findings

### 1. Fixed Viewport Width (1440px) vs. Height Discrepancies
Even though both the Figma baseline export images and the Playwright test browser viewport are set to a fixed **`1440px` width**, significant height differences exist between Figma design frames and the actual live website DOM elements.

* **Pixelmatch Behavior**: When `pixelmatch` compares a 1440px-wide actual live screenshot against a 1440px-wide baseline export of a different height, it normalizes canvas bounds and highlights all height drift, missing elements, and extra padding in **bright red pixel diffs**.
* **Example 1 — Frequently Asked Questions (FAQ)**:
  - *Figma Baseline*: Design frame exported with accordion items **expanded** ($\text{height } 1440 \times 1337\text{px}$).
  - *Live Website Actual*: Rendered with accordion items **collapsed** by default ($\text{height } 1440 \times 600\text{px}$).
  - *Diff Result*: `pixelmatch` flags the bottom 737px region containing the expanded answers in bright red diff.
* **Example 2 — Header Section**:
  - *Figma Baseline*: Frame exported at $\text{height } 1440 \times 61\text{px}$.
  - *Live Website Actual*: Live header container renders at $\text{height } 1440 \times 160\text{px}$ due to large top/bottom padding and logo scaling.
  - *Diff Result*: `pixelmatch` highlights the 99px vertical padding drift in bright red diff.

---

### 2. Figma Dark Theme Baseline vs. Live Light Theme Background Discrepancy
A key visual workaround identified during asset fetching from Figma is that certain Figma design frames export with a **dark theme background** (e.g. `#0c374a` or dark overlay canvas), while the live website implementation renders a **light/white background** (`#ffffff`).

* **Example 1 — Footer Section**:
  - *Figma Baseline*: Design frame exported with a **dark blue background** (`#0c374a`).
  - *Live Website Actual*: Live site renders a **pure white background** (`#ffffff`) with dark body text.
  - *Diff Result*: `pixelmatch` flags the entire background area in bright red (91.46% diff) due to total color inversion between `#0c374a` dark and `#ffffff` light.
* **Example 2 — At Fractional AI Consultant, Accessible & Affordable Section**:
  - *Figma Baseline*: Exported frame contains a dark mode canvas wrapper surrounding the light card container.
  - *Live Website Actual*: Live site renders the section on a clean white page canvas (`#ffffff`).
  - *QA Framework Handling*: The visual comparator preserves baseline integrity, captures the live light background screenshot cleanly, and logs the background theme mismatch in `reports/ui-design-validation-report.html`.

---

## 1. Design & Technical Workarounds

### 🚨 Bug #1: Figma Design Frame Structure — Header Overlaid on Hero Banner
* **Observation**: In the Figma design file, the `Header` frame was created with a height of `61px` overlaid directly on top of the `Hero` frame (`1440 × 963px`), rather than as an independent, standalone top section frame.
* **Impact**: Capturing standard DOM element screenshots of the live `<header>` element (which renders at `1440 × 160px`) caused an **86% false-positive pixel diff** due to vertical aspect ratio distortion (`1440 × 160` vs `1441 × 61`).
* **QA Framework Handling**:
  - Implemented a specialized header clipper in `VisualComparator.captureSection('Header')`.
  - Captures the top `61px` region (`y: 0`, height: `61px`) overlaying the Hero top area.
  - Aligns live actual dimensions (`1440 × 61`) **1-to-1** with the Figma `Header.png` baseline (`1441 × 61`).

---

## 2. Live Website Design & Semantic Defects Found

### ❌ Defect #2: Missing Semantic H2 Heading in "Benefits of Hiring" Section
* **Location**: Section `<section class="benefits-hiring">`
* **Defect**: The section title text (*"The Benefits of hiring from Fractional AI Consultant"*) was implemented in the live DOM using a `<p class="title">` / `<div>` element instead of a semantic `<h2>` tag.
* **Accessibility / SEO Impact**: Fails WCAG accessibility guidelines and screen reader navigation. Heading structure skips from `H1` to `H3`.
* **Playwright Test Result**: Failed `semantic structure` test: `FAIL — No H2 found — section is missing semantic H2 heading`.

### ❌ Defect #3: Live Header Height & Padding Discrepancy
* **Design Spec**: Figma Header frame is `61px` high.
* **Live Implementation**: Live site header container renders at `160px` height due to large top/bottom padding and logo scaling.
* **Visual Regression Impact**: 85.23% pixel mismatch logged between design target and live site.

### ❌ Defect #4: Typography Font Size Mismatches
* **Location**: Section `The Benefits of hiring from Fractional AI Consultant`
* **Defect**: Live section title renders at `42px` font size, whereas Figma design token targets `45px` (`Mona Sans`, 700 weight, `45px`).

### 🚨 Bug #5: Sticky/Fixed Header Overlaying Content Section Screenshots
* **Observation**: The live website header (`.faic-header`) uses CSS `position: sticky` / `position: fixed` to remain pinned at the top of the browser viewport during scrolling.
* **Impact**:
  - When scrolling to lower sections (`CTA`, `FAQ`, `Cost Comparison`, `Why Choose`, etc.), standard viewport screenshots captured the sticky header overlaying the top portion of the section content.
  - In Figma, baseline design exports for content sections do **NOT** include the sticky header overlay.
  - This caused visual regression tests across sections to fail with high pixel mismatch percentages due to the header bar overlaying content images.
* **QA Framework Handling**:
  - Implemented automatic sticky header hiding (`display: none !important` / `visibility: hidden`) in `VisualComparator.captureSection()` prior to capturing content section screenshots.
  - Used Playwright's native `targetLocator.screenshot()` to isolate section DOM elements cleanly without header overlays, ensuring actual screenshots match the clean Figma baseline exports.

---

## 3. Summary Matrix

| Issue ID | Section | Category | Status | Details |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | Header | Figma Structure Bug | Handled in Framework | Header frame in Figma overlaid on Hero (`61px`). Resolved via `VisualComparator` top clipper. |
| **DEF-02** | Benefits | Semantic / Accessibility | Open Defect | Missing semantic `<h2>` tag on section title. |
| **DEF-03** | Header | Layout & Spacing | Open Defect | Live header height (`160px`) differs from Figma baseline (`61px`). |
| **DEF-04** | Benefits | Typography | Open Defect | Live H2 title font size (`42px`) vs Figma token (`45px`). |
| **BUG-05** | All Sections | Fixed Layout / Visual | Handled in Framework | Sticky header overlay on section captures. Handled via `VisualComparator` DOM isolation. |

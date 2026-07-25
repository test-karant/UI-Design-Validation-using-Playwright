# Implementation Logs

## Session: 2026-07-25

---

### Phase 1 — Project Scaffold & Basic Test (Done)

- Initialized npm project with Playwright, TypeScript, pixelmatch, pngjs.
- Created `playwright.config.ts` with `baseURL`, `httpCredentials` (iamdev / letmein), viewport 1440×1200.
- Created folder structure: `tests/e2e`, `tests/pages`, `tests/utils`, `tests/data`, `tests/scripts`, `screenshots/{baseline,actual,diff}`, `reports/`.
- Implemented a single monolithic test in `tests/e2e/landing-page.spec.ts` covering basic visual + typography.

---

### Phase 2 — Section Structure Redesign (Done: 2026-07-25)

#### Objective
Split the single monolithic test into **13 per-section describe blocks**, one for each named Figma section. Each block runs independent visual + layout checks via reusable utilities and appends its result to `reports/section-report.json`.

#### Files changed / created

| File | Change |
|---|---|
| `tests/pages/landing-page.ts` | Added `baselineKey` to `SectionDefinition`; mapped all 13 sections with exact Figma export filenames |
| `tests/utils/section-checker.ts` | **New** — reusable structural checks: logo alignment, menu structure, menu item spacing, section layout, footer content, footer links |
| `tests/utils/visual-comparator.ts` | Added optional `baselineKey` param so baseline lookup uses the exact Figma filename independent of the section name |
| `tests/utils/report-generator.ts` | Added `SectionReport` interface and `appendSectionReport()` — merges per-section results into `reports/section-report.json` |
| `tests/e2e/landing-page.spec.ts` | Full rewrite — 13 `test.describe` blocks (one per section) + shared `runSectionValidation()` helper |
| `package.json` | Added per-group npm scripts (see below) |

#### Section → baseline file mapping

| Section name | Baseline file |
|---|---|
| Header | `Header.png` |
| Hero | `Hero.png` |
| Why Choose a Fractional AI Consultant? | `Why Choose a Fractional AI Consultant_.png` |
| How Your AI Consultant Help Your Business Thrive | `How Your AI Consultant Help Your Business Thrive.png` |
| The Benefits of hiring from Fractional AI Consultant | `The Benefits of hiring from Fractional AI Consultant.png` |
| Cost Comparison: Fractional Specialist vs. In-House Hire | `Cost Comparison_ Fractional Specialist vs. In-House Hire.png` |
| At Fractional AI Consultant, we make hiring AI consultants accessible and affordable | `At Fractional AI Consultant, we make hiring AI consultants accessible and affordable_.png` |
| What Agencies Do with AI Consultants After Hiring Them | `What Agencies Do with AI Consultants After Hiring Them.png` |
| Why hire from Fractional AI Consultant? | `Why hire from Fractional AI Consultant_.png` |
| What to Expect When You Work with Us | `What to Expect When You Work with Us.png` |
| Frequently Asked Questions | `Frequently Asked Questions.png` |
| CTA | `CTA.png` |
| Footer | `Footer.png` |

#### Per-section utility calls (current)

Every section test calls `runSectionValidation()` which:
1. Calls `VisualComparator.captureSection(name, locator, baselineKey)` → captures actual, diffs against Figma baseline
2. Calls `ReportGenerator.appendSectionReport()` → merges result into `reports/section-report.json`
3. Logs visual diff % and each layout check result to console

**Header** additionally calls:
- `SectionChecker.checkLogoAlignment()` — logo visible and y ≤ 150px
- `SectionChecker.checkMenuStructure()` — all nav links visible with text
- `SectionChecker.checkMenuItemSpacing()` — gap variance ≤ 10px

**Footer** additionally calls:
- `SectionChecker.checkFooterContent()` — non-empty text
- `SectionChecker.checkFooterLinks()` — all links visible

All other sections call `SectionChecker.checkSectionLayout()` only (baseline for future expansion).

---

### Run commands

```cmd
# Run all 13 section tests
npm test

# Run a specific section (any substring of describe block name)
npx playwright test --grep "Header"
npx playwright test --grep "Footer"
npx playwright test --grep "Hero"
npx playwright test --grep "FAQ"
npx playwright test --grep "CTA"

# npm shortcuts
npm run test:visual          # all sections that contain "Visual Validation" — legacy group
npm run test:header-footer   # Header & Footer layout only
npm run test:typography      # Typography group
npm run test:semantic        # Semantic structure group
npm run test:buttons         # Buttons & components group

# View HTML report
npm run report
```

---

### Pending (next phases)

- [ ] Typography validation per section (Figma token vs live computed style)
- [ ] Semantic tag validation per section (H1→H2→H3 hierarchy)
- [ ] Button & component validation (bg color, border-radius, contrast)
- [ ] Figma token fetch (requires `FIGMA_TOKEN` env var)
- [ ] Refine locators once live site DOM is inspected (current locators use nth-based section ordering)

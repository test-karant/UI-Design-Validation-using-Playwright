/**
 * Landing Page — Full Validation Suite
 *
 * Each page section has its own describe block containing up to 5 test types:
 *   1. visual regression      — pixel-diff of live screenshot vs Figma baseline
 *   2. typography             — font-size, font-weight, color via getComputedStyle
 *   3. semantic structure     — heading hierarchy and tag presence (H1/H2/H3)
 *   4. buttons and components — button background-color, text-color, border-radius
 *   5. layout and spacing     — padding, overflow, heading alignment
 *
 * Run all tests:              npm test
 * Run by section:             npx playwright test --grep "Hero"
 * Run by validation type:     npx playwright test --grep "typography"
 *                             npx playwright test --grep "visual regression"
 */

import { expect, test } from '@playwright/test';
import { readFile } from 'fs/promises';
import path from 'path';
import { FigmaDesignTokens } from '../utils/figma-client';
import { LandingPage, SectionDefinition } from '../pages/landing-page';
import { ReportGenerator } from '../utils/report-generator';
import { SectionChecker } from '../utils/section-checker';
import { TypographyChecker } from '../utils/typography-checker';
import { SemanticChecker } from '../utils/semantic-checker';
import { ComponentChecker } from '../utils/component-checker';
import { LayoutChecker } from '../utils/layout-checker';
import { VisualComparator } from '../utils/visual-comparator';

// ─── Shared constants ─────────────────────────────────────────────────────────

const REPORTS_DIR = 'reports';

/**
 * Maximum pixel difference allowed between the Figma baseline and the live
 * screenshot. 5 means up to 5% of pixels may differ before the test fails.
 */
const DIFF_THRESHOLD = 5;

// ─── Shared helpers ───────────────────────────────────────────────────────────

/**
 * Loads Figma design tokens from the pre-fetched JSON file.
 * Returns null when the file has not been populated yet.
 * To populate: set FIGMA_TOKEN env var and run fetch-figma-tokens.ts
 */
async function loadFigmaTokens(): Promise<FigmaDesignTokens | null> {
  try {
    const tokenPath = path.resolve(__dirname, '..', 'data', 'figma-design-tokens.json');
    const raw = await readFile(tokenPath, 'utf-8');
    const parsed = JSON.parse(raw) as FigmaDesignTokens;
    if (!parsed.fetchedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Opens the home page and waits for it to fully load.
 * Returns all section locators so each test can find the section it needs.
 */
async function setupPage(page: import('@playwright/test').Page): Promise<{ sections: SectionDefinition[] }> {
  const landingPage = new LandingPage(page);
  await landingPage.gotoHomepage();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  return { sections: landingPage.getSections() };
}

/** Finds a section by its name from the list returned by getSections(). */
function findSection(sections: SectionDefinition[], name: string): SectionDefinition | undefined {
  return sections.find((s) => s.name === name);
}

/**
 * Captures the actual screenshot, diffs it against the Figma baseline, and
 * saves the result to reports/section-report.json.
 * Returns diffPercent as 0-100 (e.g. 2.5 means 2.5% of pixels differ).
 */
async function runVisualComparison(
  page: import('@playwright/test').Page,
  section: SectionDefinition
): Promise<{ diffPercent: number; note: string }> {
  // Pass captureFromTop through from the section definition.
  // When true (e.g. Hero), the screenshot starts at y=0 to include the
  // header overlay that is baked into the Figma export for that section.
  const visual = await new VisualComparator(page).captureSection(
    section.name, section.locator, section.baselineKey, section.captureFromTop
  );
  await new ReportGenerator().appendSectionReport(REPORTS_DIR, {
    section: section.name,
    visual: { isMatch: visual.isMatch, diffPercent: visual.diffPercent, note: visual.note },
    layoutChecks: []
  });
  const pct = visual.diffPercent * 100;
  console.log(`  [${section.name}] visual diff: ${pct.toFixed(2)}% — ${visual.note}`);
  return { diffPercent: pct, note: visual.note };
}

// ══════════════════════════════════════════════════════════════════════════════
// 1. HEADER
// ══════════════════════════════════════════════════════════════════════════════
test.describe('Header', () => {

  test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Header');
    expect(section, 'Header section locator should be defined').toBeTruthy();
    const { diffPercent } = await runVisualComparison(page, section!);
    expect(diffPercent, `Header diff ${diffPercent.toFixed(2)}% exceeds ${DIFF_THRESHOLD}%`).toBeLessThanOrEqual(DIFF_THRESHOLD);
  });

  test('layout — logo alignment, navigation links and menu spacing', async ({ page }) => {
    // SectionChecker validates structural layout specific to the header.
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Header');
    expect(section, 'Header section locator should be defined').toBeTruthy();
    const checker = new SectionChecker(page);
    const results = await Promise.all([
      checker.checkLogoAlignment(section!.locator),
      checker.checkMenuStructure(section!.locator),
      checker.checkMenuItemSpacing(section!.locator),
      checker.checkSectionLayout(section!.locator, 'Header')
    ]);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('typography — navigation link font properties', async ({ page }) => {
    // Reads font-size, weight and color of the CTA button in the header using getComputedStyle.
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Header');
    expect(section).toBeTruthy();
    const result = await new TypographyChecker(page).checkElement(
      section!.locator, 'a:not([class*="logo"])', 'Navigation Link', await loadFigmaTokens()
    );
    if (result) {
      console.log(`  [${result.element}] fontSize:${result.fontSize} weight:${result.fontWeight} color:${result.color}`);
      console.log(`  Figma expected: ${result.figmaExpected} — ${result.note}`);
      expect(parseInt(result.fontSize), 'Navigation link font-size should be > 0').toBeGreaterThan(0);
    }
  });

  test('layout and spacing — no horizontal overflow', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Header');
    expect(section).toBeTruthy();
    const result = await new LayoutChecker(page).checkNoHorizontalOverflow(section!.locator, 'Header');
    console.log(`  ${result.passed ? 'PASS' : 'FAIL'} ${result.check}: ${result.detail}`);
    expect(result.passed, `${result.check} — ${result.detail}`).toBe(true);
  });

});

// ══════════════════════════════════════════════════════════════════════════════
// 2. HERO
// ══════════════════════════════════════════════════════════════════════════════
test.describe('Hero', () => {

  test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Hero');
    expect(section, 'Hero section locator should be defined').toBeTruthy();
    const { diffPercent } = await runVisualComparison(page, section!);
    expect(diffPercent).toBeLessThanOrEqual(DIFF_THRESHOLD);
  });

  test('typography — H1 heading, paragraph and CTA button', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Hero');
    expect(section).toBeTruthy();
    const results = await new TypographyChecker(page).checkSection(section!.locator, await loadFigmaTokens());
    for (const r of results) {
      console.log(`  [${r.element}] ${r.fontSize} | ${r.fontWeight} | ${r.color} — ${r.note}`);
      expect(parseInt(r.fontSize), `${r.element} font-size should be > 0`).toBeGreaterThan(0);
    }
  });

  test('semantic structure — H1 heading exists and is not empty', async ({ page }) => {
    // Hero is the only section that should contain an H1 (the main page heading).
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Hero');
    expect(section).toBeTruthy();
    const checker = new SemanticChecker();
    const results = [
      await checker.checkHeadingExists(section!.locator, 'h1', 'Hero'),
      await checker.checkHeadingTextNotEmpty(section!.locator, 'h1')
    ];
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('buttons and components — CTA button styles', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Hero');
    expect(section).toBeTruthy();
    const results = await new ComponentChecker(page).checkButtonStyles(section!.locator, 'Hero');
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('layout and spacing — section padding and overflow', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Hero');
    expect(section).toBeTruthy();
    const checker = new LayoutChecker(page);
    const results = await Promise.all([
      checker.checkSectionSpacing(section!.locator, 'Hero'),
      checker.checkNoHorizontalOverflow(section!.locator, 'Hero')
    ]);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

});

// Helper: builds the 5 standard test blocks for a content section (H2-based sections).
// Used by sections 3-12 — they all share the same check pattern.
function contentSectionTests(SECTION: string): void {

  test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION);
    expect(section, `${SECTION} locator should be defined`).toBeTruthy();
    const { diffPercent } = await runVisualComparison(page, section!);
    expect(diffPercent).toBeLessThanOrEqual(DIFF_THRESHOLD);
  });

  test('typography — H2 heading and paragraph font properties', async ({ page }) => {
    // getComputedStyle reads the final rendered font values after all CSS is applied.
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION);
    expect(section).toBeTruthy();
    const results = await new TypographyChecker(page).checkSection(section!.locator, await loadFigmaTokens());
    for (const r of results) {
      console.log(`  [${r.element}] ${r.fontSize} | ${r.fontWeight} | ${r.color} — ${r.note}`);
      expect(parseInt(r.fontSize), `${r.element} font-size should be > 0`).toBeGreaterThan(0);
    }
  });

  test('semantic structure — H2 heading hierarchy and content', async ({ page }) => {
    // Verifies the section has an H2, no skipped heading levels, and non-empty heading text.
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION);
    expect(section).toBeTruthy();
    const checker = new SemanticChecker();
    const results = [
      await checker.checkHeadingExists(section!.locator, 'h2', SECTION),
      await checker.checkHeadingHierarchy(section!.locator, SECTION),
      await checker.checkHeadingTextNotEmpty(section!.locator, 'h2')
    ];
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('buttons and components — button background color and styles', async ({ page }) => {
    // Checks that any button in this section has a visible background and text color.
    // If no buttons exist, the check passes automatically with a skip note.
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION);
    expect(section).toBeTruthy();
    const results = await new ComponentChecker(page).checkButtonStyles(section!.locator, SECTION);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('layout and spacing — section padding and no horizontal overflow', async ({ page }) => {
    // checkSectionSpacing reads CSS padding/margin via getComputedStyle.
    // checkNoHorizontalOverflow uses boundingBox() to measure rendered width vs viewport.
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION);
    expect(section).toBeTruthy();
    const checker = new LayoutChecker(page);
    const results = await Promise.all([
      checker.checkSectionSpacing(section!.locator, SECTION),
      checker.checkNoHorizontalOverflow(section!.locator, SECTION)
    ]);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

}

// ══════════════════════════════════════════════════════════════════════════════
// 3-11. CONTENT SECTIONS  (each uses the same 5 test types)
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Why Choose a Fractional AI Consultant?', () => {
  contentSectionTests('Why Choose a Fractional AI Consultant?');
});

test.describe('How Your AI Consultant Help Your Business Thrive', () => {
  contentSectionTests('How Your AI Consultant Help Your Business Thrive');
});

test.describe('The Benefits of hiring from Fractional AI Consultant', () => {
  contentSectionTests('The Benefits of hiring from Fractional AI Consultant');
});

test.describe('Cost Comparison: Fractional Specialist vs. In-House Hire', () => {
  contentSectionTests('Cost Comparison: Fractional Specialist vs. In-House Hire');
});

test.describe('At Fractional AI Consultant, we make hiring AI consultants accessible and affordable', () => {
  contentSectionTests('At Fractional AI Consultant, we make hiring AI consultants accessible and affordable');
});

test.describe('What Agencies Do with AI Consultants After Hiring Them', () => {
  contentSectionTests('What Agencies Do with AI Consultants After Hiring Them');
});

test.describe('Why hire from Fractional AI Consultant?', () => {
  contentSectionTests('Why hire from Fractional AI Consultant?');
});

test.describe('What to Expect When You Work with Us', () => {
  contentSectionTests('What to Expect When You Work with Us');
});

test.describe('Frequently Asked Questions', () => {
  contentSectionTests('Frequently Asked Questions');
});

test.describe('CTA', () => {
  contentSectionTests('CTA');
});

// ══════════════════════════════════════════════════════════════════════════════
// 13. FOOTER
// ══════════════════════════════════════════════════════════════════════════════
test.describe('Footer', () => {

  test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Footer');
    expect(section, 'Footer section locator should be defined').toBeTruthy();
    const { diffPercent } = await runVisualComparison(page, section!);
    expect(diffPercent, `Footer diff ${diffPercent.toFixed(2)}% exceeds ${DIFF_THRESHOLD}%`).toBeLessThanOrEqual(DIFF_THRESHOLD);
  });

  test('layout — footer content, links and structure', async ({ page }) => {
    // SectionChecker provides footer-specific checks: text content and link visibility.
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Footer');
    expect(section).toBeTruthy();
    const checker = new SectionChecker(page);
    const results = await Promise.all([
      checker.checkFooterContent(section!.locator),
      checker.checkFooterLinks(section!.locator),
      checker.checkSectionLayout(section!.locator, 'Footer')
    ]);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('typography — footer text and copyright font properties', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Footer');
    expect(section).toBeTruthy();
    const result = await new TypographyChecker(page).checkElement(
      section!.locator, 'p', 'Footer Text', await loadFigmaTokens()
    );
    if (result) {
      console.log(`  [${result.element}] fontSize:${result.fontSize} weight:${result.fontWeight} color:${result.color}`);
      expect(parseInt(result.fontSize), 'Footer text font-size should be > 0').toBeGreaterThan(0);
    }
  });

  test('layout and spacing — footer padding and no horizontal overflow', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Footer');
    expect(section).toBeTruthy();
    const checker = new LayoutChecker(page);
    const results = await Promise.all([
      checker.checkSectionSpacing(section!.locator, 'Footer'),
      checker.checkNoHorizontalOverflow(section!.locator, 'Footer')
    ]);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

});

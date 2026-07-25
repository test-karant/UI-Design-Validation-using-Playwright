import { expect, test } from '@playwright/test';
import { TypographyChecker } from '../utils/typography-checker';
import { SemanticChecker } from '../utils/semantic-checker';
import { ComponentChecker } from '../utils/component-checker';
import { LayoutChecker } from '../utils/layout-checker';
import { DIFF_THRESHOLD, findSection, loadFigmaTokens, runVisualComparison, setupPage } from '../utils/test-helpers';

const SECTION_NAME = 'At Fractional AI Consultant, we make hiring AI consultants accessible and affordable';

test.describe(SECTION_NAME, () => {

  test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION_NAME);
    expect(section, `${SECTION_NAME} locator should be defined`).toBeTruthy();
    const { diffPercent } = await runVisualComparison(page, section!);
    expect(diffPercent).toBeLessThanOrEqual(DIFF_THRESHOLD);
  });

  test('typography — H2 heading and paragraph font properties', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION_NAME);
    expect(section).toBeTruthy();
    const results = await new TypographyChecker(page).checkSection(section!.locator, await loadFigmaTokens());
    for (const r of results) {
      console.log(`  [${r.element}] ${r.fontSize} | ${r.fontWeight} | ${r.color} — ${r.note}`);
      expect(parseInt(r.fontSize), `${r.element} font-size should be > 0`).toBeGreaterThan(0);
    }
  });

  test('semantic structure — H2 heading hierarchy and content', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION_NAME);
    expect(section).toBeTruthy();
    const checker = new SemanticChecker();
    const results = [
      await checker.checkHeadingExists(section!.locator, 'h2', SECTION_NAME),
      await checker.checkHeadingHierarchy(section!.locator, SECTION_NAME),
      await checker.checkHeadingTextNotEmpty(section!.locator, 'h2')
    ];
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('buttons and components — button background color and styles', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION_NAME);
    expect(section).toBeTruthy();
    const results = await new ComponentChecker(page).checkButtonStyles(section!.locator, SECTION_NAME);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

  test('layout and spacing — section padding and no horizontal overflow', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, SECTION_NAME);
    expect(section).toBeTruthy();
    const checker = new LayoutChecker(page);
    const results = await Promise.all([
      checker.checkSectionSpacing(section!.locator, SECTION_NAME),
      checker.checkNoHorizontalOverflow(section!.locator, SECTION_NAME)
    ]);
    for (const r of results) {
      console.log(`  ${r.passed ? 'PASS' : 'FAIL'} ${r.check}: ${r.detail}`);
      expect(r.passed, `${r.check} — ${r.detail}`).toBe(true);
    }
  });

});

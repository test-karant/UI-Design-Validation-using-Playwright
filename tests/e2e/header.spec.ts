import { expect, test } from '@playwright/test';
import { SectionChecker } from '../utils/section-checker';
import { TypographyChecker } from '../utils/typography-checker';
import { LayoutChecker } from '../utils/layout-checker';
import { DIFF_THRESHOLD, findSection, loadFigmaTokens, runVisualComparison, setupPage } from '../utils/test-helpers';

test.describe('Header Section', () => {

  test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Header');
    expect(section, 'Header section locator should be defined').toBeTruthy();
    const { diffPercent } = await runVisualComparison(page, section!);
    expect(diffPercent, `Header diff ${diffPercent.toFixed(2)}% exceeds ${DIFF_THRESHOLD}%`).toBeLessThanOrEqual(DIFF_THRESHOLD);
  });

  test('layout — logo alignment, navigation links and menu spacing', async ({ page }) => {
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

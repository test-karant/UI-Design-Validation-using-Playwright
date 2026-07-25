import { expect, test } from '@playwright/test';
import { SectionChecker } from '../utils/section-checker';
import { TypographyChecker } from '../utils/typography-checker';
import { LayoutChecker } from '../utils/layout-checker';
import { DIFF_THRESHOLD, findSection, loadFigmaTokens, runVisualComparison, setupPage } from '../utils/test-helpers';

test.describe('Footer Section', () => {

  test('visual regression — compare live screenshot with Figma baseline', async ({ page }) => {
    const { sections } = await setupPage(page);
    const section = findSection(sections, 'Footer');
    expect(section, 'Footer section locator should be defined').toBeTruthy();
    const { diffPercent } = await runVisualComparison(page, section!);
    expect(diffPercent, `Footer diff ${diffPercent.toFixed(2)}% exceeds ${DIFF_THRESHOLD}%`).toBeLessThanOrEqual(DIFF_THRESHOLD);
  });

  test('layout — footer content, links and structure', async ({ page }) => {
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

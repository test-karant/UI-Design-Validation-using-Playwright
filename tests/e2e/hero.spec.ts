import { expect, test } from '@playwright/test';
import { TypographyChecker } from '../utils/typography-checker';
import { SemanticChecker } from '../utils/semantic-checker';
import { ComponentChecker } from '../utils/component-checker';
import { LayoutChecker } from '../utils/layout-checker';
import { DIFF_THRESHOLD, findSection, loadFigmaTokens, runVisualComparison, setupPage } from '../utils/test-helpers';

test.describe('Hero Section', () => {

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

import { expect, test } from '@playwright/test';
import { VisualComparator } from '../utils/visual-comparator';
import { setupPage } from '../utils/test-helpers';

test.describe('Landing Page — Full Page Integration', () => {

  test('full page load — verify basic auth login and page readiness', async ({ page }) => {
    const { landingPage, sections } = await setupPage(page);
    expect(landingPage).toBeTruthy();
    expect(sections.length).toBeGreaterThan(0);
  });

  test('full page visual regression snapshot', async ({ page }) => {
    await setupPage(page);
    const visual = new VisualComparator(page);
    await visual.expectPageScreenshot('landing-page-full.png');
  });

});

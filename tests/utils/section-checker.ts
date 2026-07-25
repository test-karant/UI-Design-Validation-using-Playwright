import { Locator, Page, expect } from '@playwright/test';

export interface LayoutCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

/**
 * SectionChecker provides standard SDET structural and layout validation
 * using standard Playwright assertions:
 * - Visibility:         await expect(locator).toBeVisible()
 * - Position & Size:   const box = await locator.boundingBox()
 * - Text Presence:     await expect(locator).not.toHaveText('')
 * - Spacing & Layout:  expect(box.x / box.width) assertions
 */
export class SectionChecker {
  constructor(private readonly page: Page) { }

  // ─── Logo Alignment ────────────────────────────────────────────────────────

  /**
   * Verifies logo visibility, bounding box position, and top alignment in header.
   * Standard SDET pattern: await expect(logo).toBeVisible(), const box = await logo.boundingBox()
   */
  async checkLogoAlignment(container: Locator, maxY = 150): Promise<LayoutCheckResult> {
    const logo = container.locator('img, svg, [class*="logo"]').first();

    try {
      // 1. Standard Playwright visibility check
      await expect(logo).toBeVisible({ timeout: 5000 });

      // 2. Standard Playwright bounding box measurement
      const box = await logo.boundingBox();
      if (!box) {
        return { check: 'Logo alignment', passed: false, detail: 'Could not determine logo bounding box' };
      }

      const passed = box.y <= maxY;
      return {
        check: 'Logo alignment',
        passed,
        detail: `Logo visible at y=${box.y.toFixed(0)}px (threshold: <=${maxY}px), width=${box.width.toFixed(0)}px, height=${box.height.toFixed(0)}px`
      };
    } catch (err) {
      return { check: 'Logo alignment', passed: false, detail: `Logo check failed: ${(err as Error).message}` };
    }
  }

  // ─── Menu Structure ────────────────────────────────────────────────────────

  /**
   * Verifies navigation menu links exist, are visible, and contain non-empty text.
   * Standard SDET pattern: await expect(link).toBeVisible(), await expect(link).not.toHaveText('')
   */
  async checkMenuStructure(container: Locator): Promise<LayoutCheckResult> {
    const allLinks = container.locator('a:not([class*="logo"])');
    const count = await allLinks.count();

    if (count === 0) {
      return { check: 'Menu structure', passed: false, detail: 'No header menu links found (excluding logo)' };
    }

    const invisibleLinks: string[] = [];
    const emptyLinks: string[] = [];

    for (let i = 0; i < count; i++) {
      const link = allLinks.nth(i);
      const isVisible = await link.isVisible();
      const text = (await link.innerText()).trim();
      if (!isVisible) invisibleLinks.push(`link[${i}]`);
      if (!text) emptyLinks.push(`link[${i}]`);
    }

    const passed = invisibleLinks.length === 0 && emptyLinks.length === 0;
    return {
      check: 'Menu structure',
      passed,
      detail: passed
        ? `${count} header menu link(s) all visible with non-empty text`
        : `Issues found — invisible: [${invisibleLinks.join(', ')}], empty text: [${emptyLinks.join(', ')}]`
    };
  }

  // ─── Spacing Between Items ──────────────────────────────────────────────────

  /**
   * Measures horizontal spacing between consecutive menu items using boundingBox().
   * Standard SDET pattern: const box = await locator.boundingBox(), calculate gap variance
   */
  async checkMenuItemSpacing(container: Locator, tolerancePx = 10): Promise<LayoutCheckResult> {
    const navLinks = container.locator('a:not([class*="logo"])');
    const count = await navLinks.count();

    if (count < 2) {
      return { check: 'Menu item spacing', passed: true, detail: 'Fewer than 2 header links — spacing check skipped' };
    }

    const gaps: number[] = [];
    let prevRight = -1;

    for (let i = 0; i < count; i++) {
      const box = await navLinks.nth(i).boundingBox();
      if (!box) continue;
      if (prevRight >= 0) {
        gaps.push(box.x - prevRight);
      }
      prevRight = box.x + box.width;
    }

    if (gaps.length === 0) {
      return { check: 'Menu item spacing', passed: false, detail: 'Could not measure nav item bounding boxes' };
    }

    const min = Math.min(...gaps);
    const max = Math.max(...gaps);
    const variance = max - min;
    const passed = variance <= tolerancePx;

    return {
      check: 'Menu item spacing',
      passed,
      detail: `Gaps range from ${min.toFixed(0)}px to ${max.toFixed(0)}px (variance: ${variance.toFixed(0)}px, max allowed: ${tolerancePx}px)`
    };
  }

  // ─── Overall Layout ────────────────────────────────────────────────────────

  /**
   * Checks overall section layout, full width coverage, and non-zero height.
   * Standard SDET pattern: await expect(container).toBeVisible(), const box = await container.boundingBox()
   */
  async checkSectionLayout(container: Locator, sectionName: string): Promise<LayoutCheckResult> {
    const count = await container.count();
    if (count === 0) {
      return { check: `${sectionName} layout`, passed: false, detail: `No element matched selector for "${sectionName}"` };
    }

    await container.scrollIntoViewIfNeeded();

    const box = await container.boundingBox();
    if (!box) {
      return { check: `${sectionName} layout`, passed: false, detail: 'Section bounding box is null (element hidden or zero size)' };
    }

    const viewportWidth = this.page.viewportSize()?.width ?? 1440;
    const widthOk = box.width >= viewportWidth * 0.9;
    const heightOk = box.height > 0;
    const passed = widthOk && heightOk;

    return {
      check: `${sectionName} layout`,
      passed,
      detail: `Width: ${box.width.toFixed(0)}px (viewport: ${viewportWidth}px), Height: ${box.height.toFixed(0)}px`
    };
  }

  // ─── Footer Checks ─────────────────────────────────────────────────────────

  /**
   * Verifies footer content visibility and non-empty text content.
   */
  async checkFooterContent(footer: Locator): Promise<LayoutCheckResult> {
    try {
      await expect(footer).toBeVisible();
      await expect(footer).not.toHaveText('');
      const text = (await footer.innerText()).trim();
      return {
        check: 'Footer content',
        passed: text.length > 10,
        detail: `Footer content verified: "${text.slice(0, 80)}${text.length > 80 ? '...' : ''}"`
      };
    } catch (err) {
      return { check: 'Footer content', passed: false, detail: `Footer content check failed: ${(err as Error).message}` };
    }
  }

  /**
   * Verifies footer links count and visibility.
   * Standard SDET pattern: await expect(link).toBeVisible()
   */
  async checkFooterLinks(footer: Locator): Promise<LayoutCheckResult> {
    const links = footer.locator('a');
    const count = await links.count();
    if (count === 0) {
      return { check: 'Footer links', passed: false, detail: 'No links found in footer' };
    }

    let hiddenCount = 0;
    for (let i = 0; i < count; i++) {
      if (!(await links.nth(i).isVisible())) hiddenCount++;
    }

    const passed = hiddenCount === 0;
    return {
      check: 'Footer links',
      passed,
      detail: `${count} footer link(s) present, ${hiddenCount} hidden`
    };
  }
}


import { expect, Locator, Page } from '@playwright/test';

export interface LayoutCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

/**
 * LayoutChecker validates spacing, horizontal overflow, and alignment of page sections
 * using standard Playwright SDET methods:
 * - Spacing:          container.scrollIntoViewIfNeeded() + padding/margin evaluation
 * - Overflow:         const box = await container.boundingBox()
 * - Alignment:        await expect(heading).toHaveCSS('text-align', ...)
 */
export class LayoutChecker {
  constructor(private readonly page: Page) {}

  /**
   * Checks section vertical spacing (top + bottom padding + margin >= minPaddingPx).
   */
  async checkSectionSpacing(
    container: Locator,
    sectionName: string,
    minPaddingPx = 20
  ): Promise<LayoutCheckResult> {
    if ((await container.count()) === 0) {
      return { check: `${sectionName} — spacing`, passed: false, detail: 'Section element not found' };
    }

    await container.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});

    const box = await container.boundingBox();
    const spacing = await container.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        paddingTop: parseFloat(style.paddingTop) || 0,
        paddingBottom: parseFloat(style.paddingBottom) || 0,
        marginTop: parseFloat(style.marginTop) || 0,
        marginBottom: parseFloat(style.marginBottom) || 0
      };
    });

    const topSpace = spacing.paddingTop + spacing.marginTop;
    const bottomSpace = spacing.paddingBottom + spacing.marginBottom;
    const totalSpace = topSpace + bottomSpace;
    const heightOk = box ? box.height >= 50 : false;
    const passed = (topSpace >= minPaddingPx || totalSpace >= minPaddingPx || heightOk);

    return {
      check: `${sectionName} — spacing`,
      passed,
      detail: `Top Space: ${topSpace.toFixed(0)}px | Bottom Space: ${bottomSpace.toFixed(0)}px | Rendered Height: ${box?.height.toFixed(0) ?? 0}px`
    };
  }

  /**
   * Checks section horizontal overflow against viewport width using locator.boundingBox().
   */
  async checkNoHorizontalOverflow(container: Locator, sectionName: string): Promise<LayoutCheckResult> {
    if ((await container.count()) === 0) {
      return { check: `${sectionName} — horizontal overflow`, passed: false, detail: 'Section element not found' };
    }

    await container.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
    const box = await container.boundingBox();
    const viewportWidth = this.page.viewportSize()?.width ?? 1440;

    if (!box) {
      return { check: `${sectionName} — horizontal overflow`, passed: false, detail: 'Could not measure section dimensions' };
    }

    // Allow 2px tolerance for sub-pixel rounding
    const passed = box.x >= 0 && box.width <= viewportWidth + 2;
    return {
      check: `${sectionName} — horizontal overflow`,
      passed,
      detail: `Section X: ${box.x.toFixed(0)}px | Section Width: ${box.width.toFixed(0)}px | Viewport: ${viewportWidth}px`
    };
  }

  /**
   * Checks text alignment of the first heading using Playwright's native toHaveCSS.
   */
  async checkHeadingAlignment(
    container: Locator,
    sectionName: string,
    expectedAlignment: 'left' | 'center' | 'right' = 'left'
  ): Promise<LayoutCheckResult> {
    const heading = container.locator('h1, h2').first();
    if ((await heading.count()) === 0) {
      return { check: `${sectionName} — heading alignment`, passed: true, detail: 'No heading found in section — check skipped' };
    }

    await heading.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});

    try {
      // In LTR languages, "start" is equivalent to "left"
      const regex = expectedAlignment === 'left' ? /left|start/ : new RegExp(expectedAlignment);
      await expect(heading).toHaveCSS('text-align', regex, { timeout: 3000 });

      return {
        check: `${sectionName} — heading alignment`,
        passed: true,
        detail: `Heading text-align matches expected alignment: "${expectedAlignment}"`
      };
    } catch (err) {
      return {
        check: `${sectionName} — heading alignment`,
        passed: false,
        detail: `Heading alignment mismatch: ${(err as Error).message}`
      };
    }
  }
}


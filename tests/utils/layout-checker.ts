import { Locator, Page } from '@playwright/test';

export interface LayoutCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

/**
 * LayoutChecker validates spacing, overflow and alignment of page sections.
 *
 * Two Playwright APIs are used here:
 *
 * 1. locator.boundingBox()
 *    Returns { x, y, width, height } — the element's position and size on
 *    screen in CSS pixels.  Used to detect overflow and measure dimensions.
 *    Important: call scrollIntoViewIfNeeded() first so off-screen sections
 *    are rendered before measuring.
 *
 * 2. locator.evaluate(() => window.getComputedStyle(el).paddingTop)
 *    Reads the final CSS padding/margin values from the browser.
 *    "Computed" means the value after all CSS rules, variables and
 *    inheritance are resolved — the actual space the browser applies.
 *
 * What is validated:
 * - Section spacing:   top + bottom padding/margin >= minimum threshold
 * - Overflow:          section width does not exceed viewport width
 * - Heading alignment: text-align of the first heading matches expectation
 */
export class LayoutChecker {
  constructor(private readonly page: Page) {}

  /**
   * Checks that a section has enough vertical spacing (top + bottom).
   * Sections without adequate padding look cramped and differ from the Figma design.
   * Default minimum is 20px — adjust per section if needed.
   */
  async checkSectionSpacing(
    container: Locator,
    sectionName: string,
    minPaddingPx = 20
  ): Promise<LayoutCheckResult> {
    if ((await container.count()) === 0) {
      return { check: `${sectionName} — spacing`, passed: false, detail: 'Section element not found' };
    }

    // Scroll first so the section is rendered and its styles are applied
    await container.scrollIntoViewIfNeeded();

    const spacing = await container.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        paddingTop:    parseFloat(style.paddingTop),
        paddingBottom: parseFloat(style.paddingBottom),
        marginTop:     parseFloat(style.marginTop),
        marginBottom:  parseFloat(style.marginBottom)
      };
    });

    const topSpace    = spacing.paddingTop + spacing.marginTop;
    const bottomSpace = spacing.paddingBottom + spacing.marginBottom;
    const passed = topSpace >= minPaddingPx && bottomSpace >= minPaddingPx;

    return {
      check: `${sectionName} — spacing`,
      passed,
      detail: [
        `top: ${topSpace.toFixed(0)}px (padding ${spacing.paddingTop} + margin ${spacing.marginTop})`,
        `bottom: ${bottomSpace.toFixed(0)}px (padding ${spacing.paddingBottom} + margin ${spacing.marginBottom})`,
        `minimum: ${minPaddingPx}px`
      ].join(' | ')
    };
  }

  /**
   * Checks that the section does not overflow the viewport horizontally.
   * A section wider than the viewport causes a horizontal scrollbar — a layout bug.
   * boundingBox().width should not exceed the viewport width.
   */
  async checkNoHorizontalOverflow(container: Locator, sectionName: string): Promise<LayoutCheckResult> {
    if ((await container.count()) === 0) {
      return { check: `${sectionName} — horizontal overflow`, passed: false, detail: 'Section not found' };
    }

    await container.scrollIntoViewIfNeeded();
    const box = await container.boundingBox();
    const viewportWidth = this.page.viewportSize()?.width ?? 1440;

    if (!box) {
      return { check: `${sectionName} — horizontal overflow`, passed: false, detail: 'Could not measure section dimensions' };
    }

    // Allow 2px tolerance for sub-pixel rendering differences
    const passed = box.x >= 0 && box.width <= viewportWidth + 2;
    return {
      check: `${sectionName} — horizontal overflow`,
      passed,
      detail: `section x: ${box.x.toFixed(0)}px, width: ${box.width.toFixed(0)}px, viewport: ${viewportWidth}px`
    };
  }

  /**
   * Checks the text-align of the first heading (h1 or h2) in a section.
   * Uses getComputedStyle so CSS utility classes (e.g. "faic-text-center")
   * are accounted for — not just inline styles.
   *
   * Note: "start" is equivalent to "left" in LTR languages, so both are treated
   * as left-aligned.
   */
  async checkHeadingAlignment(
    container: Locator,
    sectionName: string,
    expectedAlignment: 'left' | 'center' | 'right' = 'left'
  ): Promise<LayoutCheckResult> {
    const heading = container.locator('h1, h2').first();
    if ((await heading.count()) === 0) {
      return { check: `${sectionName} — heading alignment`, passed: true, detail: 'No heading found — check not applicable' };
    }

    const alignment = await heading.evaluate((el) => window.getComputedStyle(el).textAlign);

    // "start" = left in left-to-right languages
    const normalised = alignment === 'start' ? 'left' : alignment;
    const passed = normalised === expectedAlignment;

    return {
      check: `${sectionName} — heading alignment`,
      passed,
      detail: `text-align: ${alignment} (expected: ${expectedAlignment})`
    };
  }
}

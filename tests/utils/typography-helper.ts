import { expect, Locator, Page } from '@playwright/test';

export interface TypographyProps {
  tagName: string;
  text: string;
  fontSize: string;
  fontWeight: string;
  color: string;
  fontFamily: string;
  lineHeight: string;
}

export class TypographyHelper {
  constructor(private readonly page: Page) {}

  /**
   * Standard SDET method to extract typography properties from a locator.
   *
   * @param locator Playwright locator for the element
   * @returns Structured typography properties (fontSize, fontWeight, color, fontFamily, lineHeight, text, tagName)
   */
  async getTypography(locator: Locator): Promise<TypographyProps | null> {
    if ((await locator.count()) === 0) return null;

    const first = locator.first();
    const isVisible = await first.isVisible().catch(() => false);
    if (!isVisible) return null;

    await first.scrollIntoViewIfNeeded({ timeout: 2000 }).catch(() => {});
    const text = (await first.innerText().catch(() => '')).trim();

    const computed = await locator.first().evaluate((element) => {
      const style = window.getComputedStyle(element);
      return {
        tagName: element.tagName.toLowerCase(),
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        color: style.color,
        fontFamily: style.fontFamily,
        lineHeight: style.lineHeight
      };
    });

    return {
      tagName: computed.tagName,
      text,
      fontSize: computed.fontSize,
      fontWeight: computed.fontWeight,
      color: computed.color,
      fontFamily: computed.fontFamily,
      lineHeight: computed.lineHeight
    };
  }

  /**
   * Standard SDET assertion method for typography using native Playwright toHaveCSS.
   *
   * @param locator Playwright locator for the target element
   * @param expected Expected CSS typography values
   */
  async assertTypography(
    locator: Locator,
    expected: {
      fontSize?: string;
      fontWeight?: string;
      color?: string;
      fontFamily?: string;
      lineHeight?: string;
    }
  ): Promise<void> {
    await expect(locator).toBeVisible();

    if (expected.fontSize) {
      await expect(locator).toHaveCSS('font-size', expected.fontSize);
    }
    if (expected.fontWeight) {
      await expect(locator).toHaveCSS('font-weight', expected.fontWeight);
    }
    if (expected.color) {
      await expect(locator).toHaveCSS('color', expected.color);
    }
    if (expected.fontFamily) {
      await expect(locator).toHaveCSS('font-family', expected.fontFamily);
    }
    if (expected.lineHeight) {
      await expect(locator).toHaveCSS('line-height', expected.lineHeight);
    }
  }
}


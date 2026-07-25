import { Locator, Page } from '@playwright/test';
import { FigmaDesignTokens } from './figma-client';

export interface TypographyCheckResult {
  element: string;     // e.g. "H2", "Paragraph", "Button"
  fontSize: string;    // live value from the browser, e.g. "24px"
  fontWeight: string;  // live value, e.g. "700"
  color: string;       // live value, e.g. "rgb(26, 26, 26)"
  text: string;        // first 60 chars of the element's text
  figmaExpected: string; // what Figma says it should be, or a message if no token
  matched: boolean;    // true if live values match Figma (or no Figma data to compare)
  note: string;        // human-readable explanation of the result
}

/**
 * TypographyChecker reads font properties from live page elements and
 * optionally compares them with Figma design tokens.
 *
 * How it works:
 * 1. It uses window.getComputedStyle() — a standard browser API — to read the
 *    final rendered font-size, font-weight and color of an element.
 *    "Computed" means all CSS inheritance, overrides and variables are resolved.
 * 2. If Figma tokens have been fetched (via fetch-figma-tokens.ts), it compares
 *    the design intent against what the browser actually renders.
 * 3. If no tokens exist yet, it records the live values for manual review and
 *    still passes the test (font-size > 0 is the minimum assertion).
 *
 * Figma token comparison:
 * The Figma file stores each text node with its style properties. When fetched,
 * we save them to tests/data/figma-design-tokens.json. This checker searches
 * that file for a token whose name matches the element label (e.g. "H2").
 */
export class TypographyChecker {
  constructor(private readonly page: Page) {}

  /**
   * Reads font-size, font-weight and color from one element using
   * window.getComputedStyle() — the same values the browser uses to render it.
   * Returns null if the element does not exist in the container.
   */
  private async getComputedStyle(locator: Locator): Promise<{ fontSize: string; fontWeight: string; color: string } | null> {
    if ((await locator.count()) === 0) return null;
    return locator.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        color: style.color
      };
    });
  }

  /**
   * Checks a single element type within a section container.
   *
   * @param container   Locator for the section — only searches inside this element
   * @param selector    CSS selector for the element, e.g. 'h2', 'p', 'a.faic-btn'
   * @param label       Display name for the report, e.g. 'H2 Heading'
   * @param figmaTokens Tokens loaded from figma-design-tokens.json, or null
   */
  async checkElement(
    container: Locator,
    selector: string,
    label: string,
    figmaTokens: FigmaDesignTokens | null
  ): Promise<TypographyCheckResult | null> {
    const el = container.locator(selector).first();
    if ((await el.count()) === 0) return null;

    const computed = await this.getComputedStyle(el);
    if (!computed) return null;

    const text = (await el.innerText().catch(() => '')).trim().slice(0, 60);

    // Search Figma tokens for a match by the first word of the label (e.g. "H2" from "H2 Heading")
    const keyword = label.toLowerCase().split(' ')[0];
    const figmaToken = figmaTokens?.typography.find(
      (t) => t.name.toLowerCase().includes(keyword)
    );

    if (!figmaToken) {
      return {
        element: label,
        fontSize: computed.fontSize,
        fontWeight: computed.fontWeight,
        color: computed.color,
        text,
        figmaExpected: 'No Figma token — run fetch-figma-tokens.ts to enable design comparison',
        matched: true, // no data to fail against; font-size > 0 is checked by the test
        note: 'Live value recorded. Fetch Figma tokens to enable design-vs-actual comparison.'
      };
    }

    // Compare live font-size with Figma font-size.
    // Allow ±2px tolerance for browser rendering differences (sub-pixel rounding).
    const liveFontSize = parseInt(computed.fontSize);
    const figmaFontSize = Math.round(figmaToken.fontSize);
    const sizeMatches = Math.abs(liveFontSize - figmaFontSize) <= 2;

    return {
      element: label,
      fontSize: computed.fontSize,
      fontWeight: computed.fontWeight,
      color: computed.color,
      text,
      figmaExpected: `${figmaFontSize}px / weight:${figmaToken.fontWeight} / color:${figmaToken.color ?? 'n/a'}`,
      matched: sizeMatches,
      note: sizeMatches
        ? `Font size matches Figma (live: ${liveFontSize}px, design: ${figmaFontSize}px)`
        : `Font size mismatch — live: ${liveFontSize}px, Figma design: ${figmaFontSize}px`
    };
  }

  /**
   * Runs typography checks for all common text element types found in a section:
   * H1, H2, H3, first paragraph, and first button.
   * Only returns results for elements that actually exist in the section.
   */
  async checkSection(container: Locator, figmaTokens: FigmaDesignTokens | null): Promise<TypographyCheckResult[]> {
    const elements = [
      { selector: 'h1',               label: 'H1 Heading' },
      { selector: 'h2',               label: 'H2 Heading' },
      { selector: 'h3',               label: 'H3 Heading' },
      { selector: 'p',                label: 'Paragraph' },
      { selector: 'a.faic-btn, button', label: 'Button' }
    ];

    const results: TypographyCheckResult[] = [];
    for (const { selector, label } of elements) {
      const result = await this.checkElement(container, selector, label, figmaTokens);
      if (result) results.push(result); // skip elements not present in this section
    }
    return results;
  }
}

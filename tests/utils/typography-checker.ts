import { Locator, Page } from '@playwright/test';
import { FigmaDesignTokens } from './figma-client';
import { TypographyHelper } from './typography-helper';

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
 * TypographyChecker reads typography properties using TypographyHelper.getTypography(locator)
 * and compares them with pre-fetched Figma design tokens.
 */
export class TypographyChecker {
  private readonly typographyHelper: TypographyHelper;

  constructor(private readonly page: Page) {
    this.typographyHelper = new TypographyHelper(page);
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
    const computed = await this.typographyHelper.getTypography(el);
    if (!computed) return null;

    const text = computed.text.slice(0, 60);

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
        matched: true,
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
      if (result) results.push(result);
    }
    return results;
  }
}


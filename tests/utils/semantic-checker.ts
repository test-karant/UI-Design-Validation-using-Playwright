import { Locator } from '@playwright/test';

export interface SemanticCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

/**
 * SemanticChecker validates the HTML structure of a section.
 *
 * Why semantic HTML matters:
 * - Screen readers navigate by heading levels (H1 → H2 → H3). Skipping levels
 *   (e.g. H1 → H3) breaks accessibility.
 * - Search engines use headings to understand page content. A missing H1 or
 *   wrong heading order hurts SEO.
 * - "Design intent matching": if the Figma design shows a large title in a
 *   section, the HTML should use an <h2> tag — not a styled <p> or <div>.
 *   We verify this by checking that the expected heading tag exists.
 *
 * Playwright methods used:
 * - locator.count()   — returns how many matching elements exist (no waiting)
 * - locator.nth(i)    — selects the Nth element
 * - locator.innerText() — reads the visible text of an element
 */
export class SemanticChecker {

  /**
   * Checks that a specific heading level (h1, h2, or h3) exists inside a section.
   *
   * Design intent example: if the Figma design shows a section title, the HTML
   * should have an <h2> for that title — not just a styled <div>.
   */
  async checkHeadingExists(
    container: Locator,
    level: 'h1' | 'h2' | 'h3',
    sectionName: string
  ): Promise<SemanticCheckResult> {
    const count = await container.locator(level).count();
    return {
      check: `${sectionName} — ${level.toUpperCase()} heading exists`,
      passed: count > 0,
      detail: count > 0
        ? `Found ${count} ${level.toUpperCase()} element(s)`
        : `No ${level.toUpperCase()} found — section may be missing its semantic heading`
    };
  }

  /**
   * Checks that heading levels are used in order within a section.
   * Rule: H3 should not appear inside a section that has no H2.
   *       (Skipping from H2 to H3 is fine if the parent page has H2 context,
   *        but within a section H3 should follow H2.)
   */
  async checkHeadingHierarchy(container: Locator, sectionName: string): Promise<SemanticCheckResult> {
    const h2Count = await container.locator('h2').count();
    const h3Count = await container.locator('h3').count();

    // H3 without H2 in the same section means a skipped heading level
    if (h3Count > 0 && h2Count === 0) {
      return {
        check: `${sectionName} — heading hierarchy`,
        passed: false,
        detail: `H3 found without H2 in this section — headings should not skip levels (h2: ${h2Count}, h3: ${h3Count})`
      };
    }

    return {
      check: `${sectionName} — heading hierarchy`,
      passed: true,
      detail: `Heading levels are valid (h2: ${h2Count}, h3: ${h3Count})`
    };
  }

  /**
   * Checks that heading elements have visible text content.
   * An empty <h2></h2> is invalid HTML and breaks screen reader navigation.
   */
  async checkHeadingTextNotEmpty(
    container: Locator,
    level: 'h1' | 'h2' | 'h3'
  ): Promise<SemanticCheckResult> {
    const headings = container.locator(level);
    const count = await headings.count();

    // If no headings of this level, this check does not apply — pass silently
    if (count === 0) {
      return {
        check: `${level.toUpperCase()} text content`,
        passed: true,
        detail: `No ${level.toUpperCase()} in this section — check not applicable`
      };
    }

    const emptyIndexes: number[] = [];
    for (let i = 0; i < count; i++) {
      const text = (await headings.nth(i).innerText()).trim();
      if (!text) emptyIndexes.push(i);
    }

    const passed = emptyIndexes.length === 0;
    return {
      check: `${level.toUpperCase()} text content`,
      passed,
      detail: passed
        ? `All ${count} ${level.toUpperCase()} heading(s) have visible text`
        : `Empty ${level.toUpperCase()} found at index: [${emptyIndexes.join(', ')}]`
    };
  }
}

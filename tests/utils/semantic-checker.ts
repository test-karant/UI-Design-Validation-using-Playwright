import { expect, Locator } from '@playwright/test';

export interface SemanticCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

/**
 * SemanticChecker validates HTML structure and heading hierarchy (H1 → H2 → H3)
 * using standard Playwright locator assertions:
 * - Tag existence:   await expect(locator).toBeVisible()
 * - Text content:    await expect(locator).not.toHaveText('')
 * - Tag hierarchy:   H1 → H2 → H3 sequence validation
 */
export class SemanticChecker {

  /**
   * Checks that a specific heading level (h1, h2, or h3) exists and is visible inside a section.
   * Standard SDET pattern: await expect(container.locator(level).first()).toBeVisible()
   */
  async checkHeadingExists(
    container: Locator,
    level: 'h1' | 'h2' | 'h3',
    sectionName: string
  ): Promise<SemanticCheckResult> {
    const heading = container.locator(level).first();
    const count = await container.locator(level).count();

    try {
      if (count > 0) {
        await expect(heading).toBeVisible({ timeout: 3000 });
        return {
          check: `${sectionName} — ${level.toUpperCase()} heading exists`,
          passed: true,
          detail: `Found ${count} visible ${level.toUpperCase()} element(s)`
        };
      } else {
        return {
          check: `${sectionName} — ${level.toUpperCase()} heading exists`,
          passed: false,
          detail: `No ${level.toUpperCase()} found — section is missing semantic ${level.toUpperCase()} heading`
        };
      }
    } catch (err) {
      return {
        check: `${sectionName} — ${level.toUpperCase()} heading exists`,
        passed: false,
        detail: `Heading ${level.toUpperCase()} found but not visible: ${(err as Error).message}`
      };
    }
  }

  /**
   * Checks heading hierarchy within a section (H3 should follow H2, no skipped levels).
   */
  async checkHeadingHierarchy(container: Locator, sectionName: string): Promise<SemanticCheckResult> {
    const h2Count = await container.locator('h2').count();
    const h3Count = await container.locator('h3').count();

    if (h3Count > 0 && h2Count === 0) {
      return {
        check: `${sectionName} — heading hierarchy`,
        passed: false,
        detail: `H3 found without H2 in section — heading hierarchy skipped H2 level (h2: ${h2Count}, h3: ${h3Count})`
      };
    }

    return {
      check: `${sectionName} — heading hierarchy`,
      passed: true,
      detail: `Valid heading hierarchy (h2: ${h2Count}, h3: ${h3Count})`
    };
  }

  /**
   * Checks that heading elements have non-empty text content.
   * Standard SDET pattern: await expect(heading).not.toHaveText('')
   */
  async checkHeadingTextNotEmpty(
    container: Locator,
    level: 'h1' | 'h2' | 'h3'
  ): Promise<SemanticCheckResult> {
    const headings = container.locator(level);
    const count = await headings.count();

    if (count === 0) {
      return {
        check: `${level.toUpperCase()} text content`,
        passed: true,
        detail: `No ${level.toUpperCase()} in section — check skipped`
      };
    }

    const emptyIndexes: number[] = [];
    for (let i = 0; i < count; i++) {
      const heading = headings.nth(i);
      try {
        await expect(heading).not.toHaveText('', { timeout: 3000 });
      } catch {
        emptyIndexes.push(i);
      }
    }

    const passed = emptyIndexes.length === 0;
    return {
      check: `${level.toUpperCase()} text content`,
      passed,
      detail: passed
        ? `All ${count} ${level.toUpperCase()} heading(s) contain valid non-empty text`
        : `Empty ${level.toUpperCase()} heading found at index: [${emptyIndexes.join(', ')}]`
    };
  }
}


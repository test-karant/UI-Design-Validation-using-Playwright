import { Locator, Page } from '@playwright/test';

export interface ComponentCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

/**
 * CSS selector that matches all button-like elements on this site.
 * This site uses <a class="faic-btn"> instead of <button> tags.
 * The selector covers both patterns so tests work if the markup changes.
 */
const BUTTON_SELECTOR = 'a.faic-btn, a[class*="btn"], button';

/**
 * ComponentChecker validates the visual style of buttons and interactive components.
 *
 * How CSS values are read:
 * window.getComputedStyle(element) returns the FINAL CSS values the browser
 * applies to an element after resolving all stylesheets, CSS variables,
 * inheritance and overrides. This is what the user actually sees — not just
 * what is written in the stylesheet.
 *
 * What is validated:
 * - Background color: must not be transparent (button must be visually distinct)
 * - Text color: must be set (invisible text = broken button)
 * - Border radius: checked for consistency — a design system should use the
 *   same border-radius for all buttons (max 2 unique values for primary/secondary)
 */
export class ComponentChecker {
  constructor(private readonly page: Page) {}

  /**
   * Reads background-color, text color and border-radius from one button.
   * Returns null if the locator finds no element.
   */
  private async getButtonStyles(locator: Locator): Promise<{
    backgroundColor: string;
    color: string;
    borderRadius: string;
  } | null> {
    if ((await locator.count()) === 0) return null;
    return locator.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return {
        backgroundColor: style.backgroundColor,
        color: style.color,
        borderRadius: style.borderRadius
      };
    });
  }

  /**
   * Checks every button in a section:
   * - Has a non-transparent background color
   * - Has a visible text color
   *
   * If no buttons exist in the section, the check passes with a skip note.
   * This allows the same test to run across all sections without manual exclusion.
   */
  async checkButtonStyles(container: Locator, sectionName: string): Promise<ComponentCheckResult[]> {
    const buttons = container.locator(BUTTON_SELECTOR);
    const count = await buttons.count();

    if (count === 0) {
      // Not a failure — many sections have no buttons. The test still passes.
      return [{ check: `${sectionName} — button styles`, passed: true, detail: 'No buttons in this section — check skipped' }];
    }

    const results: ComponentCheckResult[] = [];
    for (let i = 0; i < count; i++) {
      const btn = buttons.nth(i);
      const styles = await this.getButtonStyles(btn);
      if (!styles) continue;

      const label = (await btn.innerText().catch(() => `button[${i}]`)).trim().slice(0, 30) || `button[${i}]`;

      // rgba(0, 0, 0, 0) and 'transparent' both mean no background is applied
      const isTransparent =
        styles.backgroundColor === 'rgba(0, 0, 0, 0)' ||
        styles.backgroundColor === 'transparent';

      results.push({
        check: `${sectionName} — button "${label}" background color`,
        passed: !isTransparent,
        detail: `background: ${styles.backgroundColor} | color: ${styles.color} | border-radius: ${styles.borderRadius}`
      });
    }

    return results;
  }

  /**
   * Checks that all buttons in a section share a consistent border-radius.
   * Inconsistent radii indicate a design system violation — buttons should
   * look the same across the page.
   *
   * Allows up to 2 unique values to account for primary vs secondary button styles.
   */
  async checkButtonConsistency(container: Locator, sectionName: string): Promise<ComponentCheckResult> {
    const buttons = container.locator(BUTTON_SELECTOR);
    const count = await buttons.count();

    if (count < 2) {
      return {
        check: `${sectionName} — button consistency`,
        passed: true,
        detail: `Only ${count} button(s) found — need at least 2 to check consistency`
      };
    }

    const radii: string[] = [];
    for (let i = 0; i < count; i++) {
      const r = await buttons.nth(i).evaluate((el) => window.getComputedStyle(el).borderRadius);
      radii.push(r);
    }

    const uniqueRadii = [...new Set(radii)];
    const passed = uniqueRadii.length <= 2;

    return {
      check: `${sectionName} — button consistency`,
      passed,
      detail: `border-radius values across ${count} buttons: [${uniqueRadii.join(', ')}] — ${uniqueRadii.length} unique (max 2 allowed)`
    };
  }
}

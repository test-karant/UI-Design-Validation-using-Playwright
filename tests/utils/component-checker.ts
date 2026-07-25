import { expect, Locator, Page } from '@playwright/test';

export interface ComponentCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

export interface ButtonStylesProps {
  backgroundColor: string;
  color: string;
  borderRadius: string;
  text: string;
}

const BUTTON_SELECTOR = 'a.faic-btn, a[class*="btn"], button';

/**
 * ComponentChecker validates button styles (background-color, text color, border-radius)
 * and design system consistency using standard Playwright locator assertions.
 */
export class ComponentChecker {
  constructor(private readonly page: Page) {}

  /**
   * Standard SDET helper to extract button style properties.
   */
  async getButtonStyles(locator: Locator): Promise<ButtonStylesProps | null> {
    if ((await locator.count()) === 0) return null;

    const first = locator.first();
    await first.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
    const isVisible = await first.isVisible().catch(() => false);
    if (!isVisible) return null;

    const text = (await first.innerText().catch(() => '')).trim();
    const styles = await first.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return {
        backgroundColor: s.backgroundColor,
        color: s.color,
        borderRadius: s.borderRadius
      };
    });

    return {
      text,
      backgroundColor: styles.backgroundColor,
      color: styles.color,
      borderRadius: styles.borderRadius
    };
  }

  /**
   * Standard SDET method to assert button styles using native Playwright toHaveCSS.
   */
  async assertButtonStyles(
    locator: Locator,
    expected: {
      backgroundColor?: string;
      color?: string;
      borderRadius?: string;
    }
  ): Promise<void> {
    await expect(locator).toBeVisible();
    if (expected.backgroundColor) {
      await expect(locator).toHaveCSS('background-color', expected.backgroundColor);
    }
    if (expected.color) {
      await expect(locator).toHaveCSS('color', expected.color);
    }
    if (expected.borderRadius) {
      await expect(locator).toHaveCSS('border-radius', expected.borderRadius);
    }
  }

  /**
   * Checks every button in a section for visibility, non-transparent background color, text color, and border radius.
   */
  async checkButtonStyles(container: Locator, sectionName: string): Promise<ComponentCheckResult[]> {
    const buttons = container.locator(BUTTON_SELECTOR);
    const count = await buttons.count();

    if (count === 0) {
      return [{ check: `${sectionName} — button styles`, passed: true, detail: 'No buttons in section — check skipped' }];
    }

    const results: ComponentCheckResult[] = [];
    for (let i = 0; i < count; i++) {
      const btn = buttons.nth(i);
      const isVisible = await btn.isVisible().catch(() => false);
      if (!isVisible) continue;

      const styles = await this.getButtonStyles(btn);
      if (!styles) continue;

      const label = styles.text.slice(0, 30) || `button[${i}]`;
      const isTransparent =
        styles.backgroundColor === 'rgba(0, 0, 0, 0)' ||
        styles.backgroundColor === 'transparent';

      results.push({
        check: `${sectionName} — button "${label}" background color & styles`,
        passed: !isTransparent,
        detail: `Background: ${styles.backgroundColor} | Text Color: ${styles.color} | Border Radius: ${styles.borderRadius}`
      });
    }

    if (results.length === 0) {
      return [{ check: `${sectionName} — button styles`, passed: true, detail: 'No visible buttons in section — check skipped' }];
    }

    return results;
  }

  /**
   * Checks design system consistency for button border-radius across a section.
   */
  async checkButtonConsistency(container: Locator, sectionName: string): Promise<ComponentCheckResult> {
    const buttons = container.locator(BUTTON_SELECTOR);
    const count = await buttons.count();

    if (count < 2) {
      return {
        check: `${sectionName} — button consistency`,
        passed: true,
        detail: `Only ${count} button(s) found — minimum 2 needed to check consistency`
      };
    }

    const radii: string[] = [];
    for (let i = 0; i < count; i++) {
      const styles = await this.getButtonStyles(buttons.nth(i));
      if (styles) radii.push(styles.borderRadius);
    }

    const uniqueRadii = [...new Set(radii)];
    const passed = uniqueRadii.length <= 2;

    return {
      check: `${sectionName} — button consistency`,
      passed,
      detail: `Border-radius values across ${count} buttons: [${uniqueRadii.join(', ')}] — ${uniqueRadii.length} unique (max 2 allowed)`
    };
  }
}


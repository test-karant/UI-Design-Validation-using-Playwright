import { Locator, Page, expect } from '@playwright/test';

export interface LayoutCheckResult {
  check: string;
  passed: boolean;
  detail: string;
}

/**
 * SectionChecker provides reusable structural and layout checks that any
 * section test can call.  Results are returned as LayoutCheckResult[] so
 * the calling test can accumulate them and pass them to ReportGenerator.
 */
export class SectionChecker {
  constructor(private readonly page: Page) {}

  // ─── Logo ──────────────────────────────────────────────────────────────────

  /**
   * Verifies the logo is visible inside the given container and positioned
   * near the top of the page (within maxY pixels from the top).
   */
  async checkLogoAlignment(container: Locator, maxY = 150): Promise<LayoutCheckResult> {
    const logo = container.locator('img, svg, [class*="logo"]').first();
    const count = await logo.count();
    if (count === 0) {
      return { check: 'Logo visibility', passed: false, detail: 'No logo element found in header' };
    }

    const visible = await logo.isVisible();
    if (!visible) {
      return { check: 'Logo visibility', passed: false, detail: 'Logo element found but not visible' };
    }

    const box = await logo.boundingBox();
    if (!box) {
      return { check: 'Logo alignment', passed: false, detail: 'Could not determine logo bounding box' };
    }

    const passed = box.y <= maxY;
    return {
      check: 'Logo alignment',
      passed,
      detail: `Logo at y=${box.y.toFixed(0)}px (threshold: <=${maxY}px), width=${box.width.toFixed(0)}px, height=${box.height.toFixed(0)}px`
    };
  }

  // ─── Navigation / Menu ─────────────────────────────────────────────────────

  /**
   * Checks that the header contains at least one non-logo link that is visible
   * and has non-empty text.
   *
   * Why broad selector:
   * The site header uses plain <a> tags directly inside a flex div — there is
   * no <nav> or <ul><li> wrapper.  We find all <a> elements in the container
   * and skip the logo link (identified by [class*="logo"]) so we only count
   * actual menu / CTA links.
   */
  async checkMenuStructure(container: Locator): Promise<LayoutCheckResult> {
    // All anchor tags in the header that are NOT the logo link
    const allLinks = container.locator('a:not([class*="logo"])');
    const count = await allLinks.count();

    if (count === 0) {
      return { check: 'Menu structure', passed: false, detail: 'No header links found (excluding logo)' };
    }

    const invisibleLinks: string[] = [];
    const emptyLinks: string[] = [];

    for (let i = 0; i < count; i++) {
      const link = allLinks.nth(i);
      const isVisible = await link.isVisible();
      const text = (await link.innerText()).trim();
      if (!isVisible) invisibleLinks.push(`link[${i}]`);
      if (!text)      emptyLinks.push(`link[${i}]`);
    }

    const passed = invisibleLinks.length === 0 && emptyLinks.length === 0;
    return {
      check: 'Menu structure',
      passed,
      detail: passed
        ? `${count} header link(s) all visible with text`
        : `Issues — invisible: [${invisibleLinks.join(', ')}], empty text: [${emptyLinks.join(', ')}]`
    };
  }

  // ─── Spacing ───────────────────────────────────────────────────────────────

  /**
   * Checks that consecutive header links have consistent horizontal spacing
   * (gap variance within tolerancePx).
   *
   * Uses the same broad <a> selector as checkMenuStructure — skips the logo
   * link so only menu/CTA items are measured.
   */
  async checkMenuItemSpacing(container: Locator, tolerancePx = 10): Promise<LayoutCheckResult> {
    // Same selector as checkMenuStructure — non-logo anchor tags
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
      if (prevRight >= 0) gaps.push(box.x - prevRight);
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
      detail: `Gap range ${min.toFixed(0)}–${max.toFixed(0)}px (variance ${variance.toFixed(0)}px, tolerance ${tolerancePx}px)`
    };
  }

  // ─── Overall layout ────────────────────────────────────────────────────────

  /**
   * Verifies the section spans the full viewport width and has non-zero height.
   *
   * Why scrollIntoViewIfNeeded:
   * Playwright's boundingBox() waits for the element to be visible but does NOT
   * scroll to it.  Sections below the fold may be lazily rendered and only
   * become visible once the browser scrolls to them.  scrollIntoViewIfNeeded()
   * triggers that render before we measure the box.
   *
   * Why count() first:
   * count() returns immediately without waiting.  If the locator resolves to
   * zero elements we return early instead of letting boundingBox() hang until
   * the 60 s test timeout.
   */
  async checkSectionLayout(container: Locator, sectionName: string): Promise<LayoutCheckResult> {
    // Immediate check — no waiting. Avoids timeout when selector finds nothing.
    const count = await container.count();
    if (count === 0) {
      return { check: `${sectionName} layout`, passed: false, detail: `No element matched the locator for "${sectionName}"` };
    }

    // Scroll off-screen sections into view so lazy-rendered content is measured correctly.
    await container.scrollIntoViewIfNeeded();

    const box = await container.boundingBox();
    if (!box) {
      return { check: `${sectionName} layout`, passed: false, detail: 'Section found in DOM but bounding box is null (possibly hidden)' };
    }

    const viewportWidth = this.page.viewportSize()?.width ?? 1440;
    const widthOk = box.width >= viewportWidth * 0.9;
    const heightOk = box.height > 0;
    const passed = widthOk && heightOk;

    return {
      check: `${sectionName} layout`,
      passed,
      detail: `width=${box.width.toFixed(0)}px (viewport=${viewportWidth}px), height=${box.height.toFixed(0)}px`
    };
  }

  // ─── Footer specific ───────────────────────────────────────────────────────

  /**
   * Checks that footer has visible text content (copyright, links, or address).
   */
  async checkFooterContent(footer: Locator): Promise<LayoutCheckResult> {
    const text = (await footer.innerText()).trim();
    const passed = text.length > 10;
    return {
      check: 'Footer content',
      passed,
      detail: passed
        ? `Footer has content: "${text.slice(0, 80)}${text.length > 80 ? '...' : ''}"`
        : 'Footer appears empty'
    };
  }

  /**
   * Checks that footer links are present and visible.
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
      detail: `${count} link(s) found, ${hiddenCount} hidden`
    };
  }
}

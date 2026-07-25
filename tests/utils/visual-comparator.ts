import { expect, Locator, Page } from '@playwright/test';
import { access, copyFile, mkdir, readFile, writeFile } from 'fs/promises';
import { constants } from 'fs';
import path from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { SectionDefinition } from '../pages/landing-page';

export interface VisualValidationResult {
  name: string;
  baselinePath: string;
  actualPath: string;
  diffPath: string;
  isMatch: boolean;
  diffPercent: number;
  note: string;
}

export class VisualComparator {
  constructor(private readonly page: Page) { }

  private getScreenshotRoot(): string {
    return path.resolve(__dirname, '..', '..', 'screenshots');
  }

  private async ensureDirectory(dirPath: string): Promise<void> {
    await mkdir(dirPath, { recursive: true });
  }

  private async fileExists(filePath: string): Promise<boolean> {
    try {
      await access(filePath, constants.F_OK);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Standard SDET method for element-level visual validation.
   * Compares a specific locator screenshot against Playwright's visual snapshot baseline.
   *
   * @param locator Playwright locator for the specific element to validate
   * @param snapshotName Unique snapshot filename (e.g. 'hero-cta-button.png')
   * @param options Playwright screenshot comparison options
   */
  async expectElementScreenshot(
    locator: Locator,
    snapshotName: string,
    options?: Parameters<ReturnType<typeof expect<Locator>>['toHaveScreenshot']>[1]
  ): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await expect(locator).toHaveScreenshot(snapshotName, {
      maxDiffPixelRatio: 0.05,
      ...options
    });
  }

  /**
   * Standard SDET method for full page visual validation.
   * Compares full page screenshot against Playwright's visual snapshot baseline.
   *
   * @param snapshotName Unique snapshot filename (e.g. 'full-landing-page.png')
   * @param options Playwright screenshot comparison options
   */
  async expectPageScreenshot(
    snapshotName: string,
    options?: Parameters<ReturnType<typeof expect<Page>>['toHaveScreenshot']>[1]
  ): Promise<void> {
    await expect(this.page).toHaveScreenshot(snapshotName, {
      maxDiffPixelRatio: 0.05,
      fullPage: true,
      ...options
    });
  }

  /**
   * Normalises a PNG to targetWidth × targetHeight preserving aspect ratio (Aspect-Fit).
   * Pads letterbox margins instead of non-proportional stretching.
   */
  private normalizePngDimensions(src: PNG, targetWidth: number, targetHeight: number): PNG {
    const dst = new PNG({ width: targetWidth, height: targetHeight });

    // Fill background with white
    for (let i = 0; i < dst.data.length; i += 4) {
      dst.data[i] = 255;
      dst.data[i + 1] = 255;
      dst.data[i + 2] = 255;
      dst.data[i + 3] = 255;
    }

    const scale = Math.min(targetWidth / src.width, targetHeight / src.height);
    const scaledW = Math.round(src.width * scale);
    const scaledH = Math.round(src.height * scale);

    const offsetX = Math.floor((targetWidth - scaledW) / 2);
    const offsetY = Math.floor((targetHeight - scaledH) / 2);

    for (let y = 0; y < scaledH; y++) {
      for (let x = 0; x < scaledW; x++) {
        const srcX = Math.min(Math.floor(x / scale), src.width - 1);
        const srcY = Math.min(Math.floor(y / scale), src.height - 1);
        const srcIdx = (srcY * src.width + srcX) * 4;
        const dstIdx = ((y + offsetY) * targetWidth + (x + offsetX)) * 4;

        dst.data[dstIdx] = src.data[srcIdx];
        dst.data[dstIdx + 1] = src.data[srcIdx + 1];
        dst.data[dstIdx + 2] = src.data[srcIdx + 2];
        dst.data[dstIdx + 3] = src.data[srcIdx + 3];
      }
    }
    return dst;
  }

  /**
   * Section-wise visual comparator against Figma baseline images.
   *
   * @param name           Human-readable section name used in reports and actual/diff filenames.
   * @param locator        Playwright locator for the section element.
   * @param baselineKey    Optional filename (without .png) to look up in screenshots/baseline/.
   *                       Defaults to `name` when not provided.
   * @param captureFromTop When true, the screenshot clip starts at y=0 (page top) instead of
   *                       the section's own y position. Use this when the Figma baseline
   *                       includes an overlaid header layer (e.g. Hero section).
   */
  async captureSection(name: string, locator: Locator, baselineKey?: string, captureFromTop = false): Promise<VisualValidationResult> {
    const root = this.getScreenshotRoot();
    const baselineDir = path.join(root, 'baseline');
    const actualDir = path.join(root, 'actual');
    const diffDir = path.join(root, 'diff');

    await this.ensureDirectory(baselineDir);
    await this.ensureDirectory(actualDir);
    await this.ensureDirectory(diffDir);

    // Baseline uses the exact Figma export filename; actual/diff use the sanitised baseline key.
    const resolvedBaselineKey = baselineKey ?? name;
    const safeName = resolvedBaselineKey.replace(/[<>:"/\\|?*]/g, '_').trim();
    const baselinePath = path.join(baselineDir, `${resolvedBaselineKey}.png`);
    const actualPath = path.join(actualDir, `${safeName}.png`);
    const diffPath = path.join(diffDir, `${safeName}.png`);

    let targetWidth = 1440;
    let targetHeight = 0;
    if (await this.fileExists(baselinePath)) {
      try {
        const bBuf = await readFile(baselinePath);
        const bPng = PNG.sync.read(bBuf);
        targetWidth = bPng.width;
        targetHeight = bPng.height;
      } catch { }
    }

    // Match browser viewport width to baseline Figma export frame width (e.g. 1920px or 1440px)
    const currentViewport = this.page.viewportSize();
    if (targetWidth > 0 && currentViewport && currentViewport.width !== targetWidth) {
      await this.page.setViewportSize({ width: targetWidth, height: currentViewport.height }).catch(() => { });
    }

    const sectionCount = await locator.count();
    const targetLocator = sectionCount > 0 ? locator : this.page.locator('body');

    // Scroll the section into view so off-screen / lazy-rendered content is fully painted.
    await targetLocator.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(300); // brief pause for scroll-triggered renders
    // Special handling for Header: crop top region from page/Hero to match Figma export frame (e.g. 61px height)
    if (name === 'Header') {
      await this.page.screenshot({
        path: actualPath,
        clip: {
          x: 0,
          y: 0,
          width: this.page.viewportSize()?.width ?? targetWidth,
          height: targetHeight > 0 ? targetHeight : 61
        }
      });
    } else {
      // Standard SDET locator screenshot: captures ONLY the section element itself cleanly
      await targetLocator.screenshot({ path: actualPath });
    }

    const actualFileReadable = await this.fileExists(actualPath);
    if (!actualFileReadable) {
      return {
        name,
        baselinePath,
        actualPath,
        diffPath,
        isMatch: false,
        diffPercent: 1,
        note: 'Actual screenshot failed'
      };
    }

    if (!(await this.fileExists(baselinePath))) {
      await copyFile(actualPath, baselinePath);
      return {
        name,
        baselinePath,
        actualPath,
        diffPath,
        isMatch: true,
        diffPercent: 0,
        note: 'Baseline created'
      };
    }

    const baselineBuffer = await readFile(baselinePath);
    const actualBuffer = await readFile(actualPath);
    const baselinePng = PNG.sync.read(baselineBuffer);
    let actualPng = PNG.sync.read(actualBuffer);

    // If dimensions differ, resize the actual screenshot to match the baseline.
    // The baseline (Figma export) is the source of truth and is never modified.
    const dimensionMismatch =
      actualPng.width !== baselinePng.width || actualPng.height !== baselinePng.height;

    if (dimensionMismatch) {
      console.log(
        `  [aspect-fit] ${name}: actual ${actualPng.width}×${actualPng.height} → baseline ${baselinePng.width}×${baselinePng.height}`
      );
      actualPng = this.normalizePngDimensions(actualPng, baselinePng.width, baselinePng.height);
    }

    const diffPng = new PNG({ width: baselinePng.width, height: baselinePng.height });
    const differencePixels = pixelmatch(
      baselinePng.data,
      actualPng.data,
      diffPng.data,
      baselinePng.width,
      baselinePng.height,
      { threshold: 0.1 }
    );

    const diffPercent = differencePixels / (baselinePng.width * baselinePng.height);
    await writeFile(diffPath, PNG.sync.write(diffPng));

    return {
      name,
      baselinePath,
      actualPath,
      diffPath,
      isMatch: diffPercent <= 0.01,
      diffPercent,
      note: diffPercent <= 0.01 ? 'No meaningful visual drift detected' : 'Visual differences detected'
    };
  }

  /**
   * Helper method to capture and compare a section object directly.
   */
  async compareSection(section: SectionDefinition): Promise<VisualValidationResult> {
    return this.captureSection(
      section.name,
      section.locator,
      section.baselineKey,
      section.captureFromTop
    );
  }
}


import { Locator, Page } from '@playwright/test';
import { access, copyFile, mkdir, readFile, writeFile } from 'fs/promises';
import { constants } from 'fs';
import path from 'path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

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
  constructor(private readonly page: Page) {}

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
   * Nearest-neighbour resize of a PNG to targetWidth × targetHeight.
   * Used to normalise the actual screenshot dimensions to match the Figma
   * baseline before running pixelmatch — the baseline is never modified.
   */
  private resizePng(src: PNG, targetWidth: number, targetHeight: number): PNG {
    const dst = new PNG({ width: targetWidth, height: targetHeight });
    const xRatio = src.width / targetWidth;
    const yRatio = src.height / targetHeight;

    for (let y = 0; y < targetHeight; y++) {
      for (let x = 0; x < targetWidth; x++) {
        const srcX = Math.min(Math.floor(x * xRatio), src.width - 1);
        const srcY = Math.min(Math.floor(y * yRatio), src.height - 1);
        const srcIdx = (srcY * src.width + srcX) * 4;
        const dstIdx = (y * targetWidth + x) * 4;
        dst.data[dstIdx]     = src.data[srcIdx];
        dst.data[dstIdx + 1] = src.data[srcIdx + 1];
        dst.data[dstIdx + 2] = src.data[srcIdx + 2];
        dst.data[dstIdx + 3] = src.data[srcIdx + 3];
      }
    }
    return dst;
  }

  /**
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

    // Baseline uses the exact Figma export filename; actual/diff use the sanitised name.
    const resolvedBaselineKey = baselineKey ?? name;
    const safeName = name.replace(/[<>:"/\\|?*]/g, '_').trim();
    const baselinePath = path.join(baselineDir, `${resolvedBaselineKey}.png`);
    const actualPath = path.join(actualDir, `${safeName}.png`);
    const diffPath = path.join(diffDir, `${safeName}.png`);

    const sectionCount = await locator.count();
    const targetLocator = sectionCount > 0 ? locator : this.page.locator('body');

    // Scroll the section into view so off-screen / lazy-rendered content is fully painted.
    await targetLocator.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(300); // brief pause for scroll-triggered renders

    // Use page.screenshot with a clip region instead of locator.screenshot().
    //
    // Why: locator.screenshot() crops to the element's bounding box, which may
    // differ in width from the Figma export (scrollbar, sub-pixel rounding).
    // page.screenshot({ clip }) always starts at x=0 and uses the full viewport
    // width — matching the Figma canvas width of 1440px exactly.
    //
    // The clip y and height come from boundingBox() so we still capture only
    // the section, not the entire page.
    const box = await targetLocator.boundingBox();

    if (box) {
      // captureFromTop: start at y=0 so the screenshot includes everything from
      // the top of the page down to the bottom of this section.
      // This is needed when the Figma export bakes the header into the section
      // image (e.g. Hero), so the actual must also include the header pixels.
      //
      // Normal case (captureFromTop: false): start at box.y so only this
      // section is captured, without anything above it.
      const clipY      = captureFromTop ? 0 : box.y;
      const clipHeight = captureFromTop ? box.y + box.height : box.height;

      await this.page.screenshot({
        path: actualPath,
        clip: {
          x: 0,
          y: clipY,
          width: this.page.viewportSize()?.width ?? box.width,
          height: clipHeight
        }
      });
    } else {
      // Fallback: if bounding box is unavailable, capture the full viewport.
      await this.page.screenshot({ path: actualPath });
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
        `  [resize] ${name}: actual ${actualPng.width}×${actualPng.height} → baseline ${baselinePng.width}×${baselinePng.height}`
      );
      actualPng = this.resizePng(actualPng, baselinePng.width, baselinePng.height);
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
}

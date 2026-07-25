import { Page } from '@playwright/test';
import { readFile } from 'fs/promises';
import path from 'path';
import { FigmaDesignTokens } from './figma-client';
import { LandingPage, SectionDefinition } from '../pages/landing-page';
import { ReportGenerator } from './report-generator';
import { VisualComparator } from './visual-comparator';

export const REPORTS_DIR = 'reports';
export const DIFF_THRESHOLD = 5;

/**
 * Loads Figma design tokens from the pre-fetched JSON file.
 */
export async function loadFigmaTokens(): Promise<FigmaDesignTokens | null> {
  try {
    const tokenPath = path.resolve(__dirname, '..', 'data', 'figma-design-tokens.json');
    const raw = await readFile(tokenPath, 'utf-8');
    const parsed = JSON.parse(raw) as FigmaDesignTokens;
    if (!parsed.fetchedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Opens the home page and waits for it to fully load.
 */
export async function setupPage(page: Page): Promise<{ landingPage: LandingPage; sections: SectionDefinition[] }> {
  const landingPage = new LandingPage(page);
  await landingPage.gotoHomepage();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  return { landingPage, sections: landingPage.getSections() };
}

/**
 * Finds a section by its name from the list returned by getSections().
 */
export function findSection(sections: SectionDefinition[], name: string): SectionDefinition | undefined {
  return sections.find((s) => s.name === name);
}

/**
 * Captures actual screenshot, compares against baseline, and records report.
 */
export async function runVisualComparison(
  page: Page,
  section: SectionDefinition
): Promise<{ diffPercent: number; note: string }> {
  const visual = await new VisualComparator(page).compareSection(section);
  await new ReportGenerator().appendSectionReport(REPORTS_DIR, {
    section: section.name,
    visual: { isMatch: visual.isMatch, diffPercent: visual.diffPercent, note: visual.note },
    layoutChecks: []
  });
  const pct = visual.diffPercent * 100;
  console.log(`  [${section.name}] visual diff: ${pct.toFixed(2)}% — ${visual.note}`);
  return { diffPercent: pct, note: visual.note };
}

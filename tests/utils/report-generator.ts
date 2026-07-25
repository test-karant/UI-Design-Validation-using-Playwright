import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { LayoutCheckResult } from './section-checker';

export interface ReportEntry {
  name: string;
  isMatch: boolean;
  note: string;
}

export interface TypographyReportEntry {
  selector: string;
  text: string;
  fontSize: string;
  fontWeight: string;
  color: string;
}

export interface SectionReport {
  section: string;
  visual: { isMatch: boolean; diffPercent: number; note: string };
  layoutChecks: LayoutCheckResult[];
}

export class ReportGenerator {
  async writeReport(reportPath: string, entries: ReportEntry[], typographyEntries: TypographyReportEntry[] = []): Promise<string> {
    const reportDir = path.dirname(reportPath);
    await mkdir(reportDir, { recursive: true });

    const content = {
      generatedAt: new Date().toISOString(),
      summary: entries.map((entry) => ({
        section: entry.name,
        result: entry.isMatch ? 'match' : 'mismatch',
        note: entry.note
      })),
      typography: typographyEntries
    };

    const outputPath = path.resolve(reportPath);
    await writeFile(outputPath, JSON.stringify(content, null, 2));
    return outputPath;
  }

  /**
   * Appends or merges a per-section detailed report into reports/section-report.json.
   * Each call writes the full accumulated array so the file is always readable.
   */
  async appendSectionReport(reportDir: string, sectionReport: SectionReport): Promise<void> {
    await mkdir(reportDir, { recursive: true });
    const reportPath = path.join(reportDir, 'section-report.json');

    let existing: SectionReport[] = [];
    try {
      const raw = await import('fs/promises').then((fs) => fs.readFile(reportPath, 'utf-8'));
      existing = JSON.parse(raw) as SectionReport[];
    } catch {
      // file doesn't exist yet — start fresh
    }

    // Replace existing entry for same section or append
    const idx = existing.findIndex((r) => r.section === sectionReport.section);
    if (idx >= 0) {
      existing[idx] = sectionReport;
    } else {
      existing.push(sectionReport);
    }

    await writeFile(reportPath, JSON.stringify(existing, null, 2), 'utf-8');
  }
}

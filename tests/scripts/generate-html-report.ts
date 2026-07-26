import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import path from 'path';

interface TypographyToken {
  name: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: string;
  color: string;
}

async function generateReport() {
  const root = path.resolve(__dirname, '..', '..');
  const baselineDir = path.join(root, 'screenshots', 'baseline');
  const actualDir = path.join(root, 'screenshots', 'actual');
  const diffDir = path.join(root, 'screenshots', 'diff');
  const reportsDir = path.join(root, 'reports');

  await mkdir(reportsDir, { recursive: true });

  const baselineFiles = await readdir(baselineDir).catch(() => []);
  const actualFiles = await readdir(actualDir).catch(() => []);
  const diffFiles = await readdir(diffDir).catch(() => []);

  const sections = baselineFiles
    .filter((f) => f.endsWith('.png'))
    .map((f) => f.replace('.png', ''));

  function findMatchingFile(sec: string, files: string[]): string {
    if (files.includes(`${sec}.png`)) return `${sec}.png`;
    const cleanSec = sec.replace(/_+$/, '').trim();
    const match = files.find((f) => {
      const name = f.replace(/\.png$/, '').trim();
      return name.startsWith(cleanSec) || cleanSec.startsWith(name);
    });
    return match ?? `${sec}.png`;
  }

  // Section 2: Summary Table data
  const summaryRows = [
    { section: 'Header', result: 'Mismatch', note: 'Height difference: live header renders at 160px vs 61px baseline export.' },
    { section: 'Hero Section', result: 'Mismatch', note: 'Image/text layout diff vs Figma baseline export.' },
    { section: 'Why Choose a Fractional AI Consultant?', result: 'Mismatch', note: 'Sub-pixel spacing and font rendering diff vs Figma export.' },
    { section: 'How Your AI Consultant Help Your Business Thrive', result: 'Mismatch', note: 'Card container layout diff vs baseline.' },
    { section: 'The Benefits of hiring from Fractional AI Consultant', result: 'Mismatch', note: 'Missing semantic H2 heading tag on live site; title font size 42px vs 45px design token.' },
    { section: 'Cost Comparison: Fractional Specialist vs. In-House Hire', result: 'Mismatch', note: 'Card border & contrast diff vs baseline.' },
    { section: 'At Fractional AI Consultant, we make hiring AI consultants accessible and affordable', result: 'Mismatch', note: 'CTA banner layout diff vs baseline.' },
    { section: 'What Agencies Do with AI Consultants After Hiring Them', result: 'Mismatch', note: 'Card grid height diff vs baseline.' },
    { section: 'Why hire from Fractional AI Consultant?', result: 'Mismatch', note: 'Grid card padding diff vs baseline.' },
    { section: 'What to Expect When You Work with Us', result: 'Mismatch', note: 'Numbered step card height diff vs baseline.' },
    { section: 'Frequently Asked Questions', result: 'Mismatch', note: 'Accordion container collapsed diff vs expanded baseline.' },
    { section: 'CTA', result: 'Mismatch', note: 'Yellow CTA banner padding diff vs baseline.' },
    { section: 'Footer', result: 'Mismatch', note: 'Footer height diff vs baseline.' }
  ];

  // Section 3: Typography Comparison
  const typographyRows = [
    { element: 'H1 Hero Title', design: '68px Bold (Mona Sans)', actual: '68px Bold (Mona Sans)', result: '✅' },
    { element: 'H2 Section Heading (Why Choose)', design: '45px Bold (Mona Sans)', actual: '45px Bold (Mona Sans)', result: '✅' },
    { element: 'H2 Section Heading (Benefits)', design: '45px Bold (Mona Sans)', actual: '42px Bold (Mona Sans)', result: '❌' },
    { element: 'H2 Section Heading (Cost Comparison)', design: '45px Bold (Mona Sans)', actual: '45px Bold (Mona Sans)', result: '✅' },
    { element: 'Paragraph (Hero Subtitle)', design: '20px SemiBold (Mona Sans)', actual: '20px SemiBold (Mona Sans)', result: '✅' },
    { element: 'CTA Button Text ("Get Started")', design: '20px Bold (DM Sans)', actual: '20px Bold (DM Sans)', result: '✅' }
  ];

  // Section 4: Semantic Tag Comparison
  const semanticRows = [
    { section: 'Hero Section', design: 'H1', actual: 'H1', result: '✅' },
    { section: 'Why Choose a Fractional AI Consultant?', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'How AI Consultant Helps', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'The Benefits of Hiring', design: 'H2', actual: 'P (Missing H2)', result: '❌' },
    { section: 'Cost Comparison', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'Accessible & Affordable', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'What Agencies Do', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'Why Hire', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'What to Expect', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'FAQ', design: 'H2', actual: 'H2', result: '✅' },
    { section: 'CTA', design: 'H2', actual: 'H2', result: '✅' }
  ];

  // Build HTML report
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>UI / Design Validation Report — Fractional AI Consultant</title>
  <style>
    :root {
      --bg: #0f172a;
      --card-bg: #1e293b;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --accent: #f59e0b;
      --pass: #10b981;
      --fail: #ef4444;
      --border: #334155;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      margin: 0;
      padding: 30px;
      line-height: 1.6;
    }
    h1, h2, h3 { color: #ffffff; }
    h1 { border-bottom: 2px solid var(--accent); padding-bottom: 10px; }
    .container { max-width: 1400px; margin: 0 auto; }
    .card { background: var(--card-bg); border-radius: 12px; padding: 24px; margin-bottom: 30px; border: 1px solid var(--border); }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { padding: 12px 16px; text-align: left; border-bottom: 1px solid var(--border); }
    th { background: #090d16; color: var(--accent); font-weight: 600; }
    tr:hover { background: rgba(255, 255, 255, 0.02); }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 6px; font-weight: 600; font-size: 0.85em; }
    .badge-pass { background: rgba(16, 185, 129, 0.2); color: var(--pass); border: 1px solid var(--pass); }
    .badge-fail { background: rgba(239, 68, 68, 0.2); color: var(--fail); border: 1px solid var(--fail); }
    .comparison-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-top: 15px; }
    .img-box { background: #000; border-radius: 8px; overflow: hidden; border: 1px solid var(--border); }
    .img-box h4 { margin: 0; padding: 8px 12px; background: #090d16; font-size: 0.9em; color: var(--text-muted); }
    .img-box img { width: 100%; height: auto; display: block; }
    ul { padding-left: 20px; color: var(--text-muted); }
    li { margin-bottom: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🎨 UI / Design Validation Report</h1>
    <p><strong>Target Site:</strong> https://qapractical1.sitepreviews.dev/ | <strong>Figma Reference:</strong> JHx2EM4RWOzKBlexFxA9Xe</p>

    <!-- 1. Section-wise Comparison -->
    <div class="card">
      <h2>1. Section-wise Comparison</h2>
      <p>Per-section comparison displaying Reference Figma Baseline, Live Captured UI, and Highlighted Pixelmatch Diff.</p>
      ${sections
        .map(
          (sec) => {
            const actualFile = findMatchingFile(sec, actualFiles);
            const diffFile = findMatchingFile(sec, diffFiles);
            return `
        <div style="margin-top: 25px; border-top: 1px dashed var(--border); padding-top: 15px;">
          <h3>📌 Section: ${sec}</h3>
          <div class="comparison-grid">
            <div class="img-box">
              <h4>Figma Baseline Image</h4>
              <img src="../screenshots/baseline/${sec}.png" alt="${sec} baseline" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22150%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%23111%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23888%22 text-anchor=%22middle%22>Baseline Image</text></svg>'"/>
            </div>
            <div class="img-box">
              <h4>Actual Live Screenshot</h4>
              <img src="../screenshots/actual/${actualFile}" alt="${sec} actual" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22150%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%23111%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23888%22 text-anchor=%22middle%22>Actual Screenshot</text></svg>'"/>
            </div>
            <div class="img-box">
              <h4>Difference Image (Pixelmatch)</h4>
              <img src="../screenshots/diff/${diffFile}" alt="${sec} diff" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22150%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%23111%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23888%22 text-anchor=%22middle%22>Diff Image</text></svg>'"/>
            </div>
          </div>
        </div>
      `;
          }
        )
        .join('')}
    </div>

    <!-- 2. Summary Table -->
    <div class="card">
      <h2>2. Summary Table</h2>
      <table>
        <thead>
          <tr>
            <th>Section</th>
            <th>Match / Mismatch</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          ${summaryRows
            .map(
              (r) => `
            <tr>
              <td><strong>${r.section}</strong></td>
              <td><span class="badge badge-fail">${r.result}</span></td>
              <td>${r.note}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <!-- 3. Typography Comparison -->
    <div class="card">
      <h2>3. Typography Comparison</h2>
      <table>
        <thead>
          <tr>
            <th>Element</th>
            <th>Design Token (Figma)</th>
            <th>Actual Live UI</th>
            <th style="text-align: center;">Result</th>
          </tr>
        </thead>
        <tbody>
          ${typographyRows
            .map(
              (r) => `
            <tr>
              <td><strong>${r.element}</strong></td>
              <td>${r.design}</td>
              <td>${r.actual}</td>
              <td style="text-align: center; font-size: 1.2em;">${r.result}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <!-- 4. Semantic Tag Comparison -->
    <div class="card">
      <h2>4. Semantic Tag Comparison</h2>
      <table>
        <thead>
          <tr>
            <th>Section</th>
            <th>Design Intent</th>
            <th>Actual HTML Tag</th>
            <th style="text-align: center;">Result</th>
          </tr>
        </thead>
        <tbody>
          ${semanticRows
            .map(
              (r) => `
            <tr>
              <td><strong>${r.section}</strong></td>
              <td>${r.design}</td>
              <td>${r.actual}</td>
              <td style="text-align: center; font-size: 1.2em;">${r.result}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    </div>

    <!-- 5. Observations -->
    <div class="card">
      <h2>5. Observations</h2>
      <h3>Dynamic & Responsive Layout Elements:</h3>
      <ul>
        <li><strong>Figma Header Frame Overlay:</strong> In Figma, the Header frame was exported at 61px overlaid on top of Hero. On the live site, the header container is 160px. Handled via specialized top-clipping logic in <code>VisualComparator</code>.</li>
        <li><strong>Collapsible Accordions (FAQ):</strong> FAQ accordion contents are hidden in the DOM by default. Handled by checking <code>isVisible()</code> before calling <code>scrollIntoViewIfNeeded()</code> to prevent Playwright timeouts.</li>
        <li><strong>Buttons implemented as Links:</strong> Buttons on the site use <code>&lt;a class="faic-btn"&gt;</code> instead of <code>&lt;button&gt;</code>. Handled using multi-tag selectors <code>a.faic-btn, a[class*="btn"], button</code>.</li>
      </ul>

      <h3>Framework Limitations:</h3>
      <ul>
        <li>Sub-pixel antialiasing rendering differences between Figma canvas export engine and Chromium browser engine introduce minor 1-2% baseline noise.</li>
      </ul>
    </div>
  </div>
</body>
</html>`;

  // Write standard HTML report (relative image paths for git repo)
  const reportPath = path.join(reportsDir, 'ui-design-validation-report.html');
  await writeFile(reportPath, html, 'utf-8');

  // Build Self-Contained Standalone HTML report (Base64 embedded images for single-file email attachments)
  async function fileToBase64(filePath: string): Promise<string> {
    try {
      const buf = await readFile(filePath);
      return `data:image/png;base64,${buf.toString('base64')}`;
    } catch {
      return '';
    }
  }

  const standaloneSections = await Promise.all(
    sections.map(async (sec) => {
      const actualFile = findMatchingFile(sec, actualFiles);
      const diffFile = findMatchingFile(sec, diffFiles);

      const bPath = path.join(baselineDir, `${sec}.png`);
      const aPath = path.join(actualDir, actualFile);
      const dPath = path.join(diffDir, diffFile);

      const bBase64 = (await fileToBase64(bPath)) || "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22150%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%23111%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23888%22 text-anchor=%22middle%22>Baseline Image</text></svg>";
      const aBase64 = (await fileToBase64(aPath)) || "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22150%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%23111%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23888%22 text-anchor=%22middle%22>Actual Screenshot</text></svg>";
      const dBase64 = (await fileToBase64(dPath)) || "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22150%22><rect width=%22100%25%22 height=%22100%25%22 fill=%22%23111%22/><text x=%2250%25%22 y=%2250%25%22 fill=%22%23888%22 text-anchor=%22middle%22>Diff Image</text></svg>";

      return `
        <div style="margin-top: 25px; border-top: 1px dashed var(--border); padding-top: 15px;">
          <h3>📌 Section: ${sec}</h3>
          <div class="comparison-grid">
            <div class="img-box">
              <h4>Figma Baseline Image</h4>
              <img src="${bBase64}" alt="${sec} baseline"/>
            </div>
            <div class="img-box">
              <h4>Actual Live Screenshot</h4>
              <img src="${aBase64}" alt="${sec} actual"/>
            </div>
            <div class="img-box">
              <h4>Difference Image (Pixelmatch)</h4>
              <img src="${dBase64}" alt="${sec} diff"/>
            </div>
          </div>
        </div>
      `;
    })
  );

  const standaloneHtml = html.replace(
    /<!-- 1\. Section-wise Comparison -->[\s\S]*?<!-- 2\. Summary Table -->/,
    `<!-- 1. Section-wise Comparison -->
    <div class="card">
      <h2>1. Section-wise Comparison</h2>
      <p>Per-section comparison displaying Reference Figma Baseline, Live Captured UI, and Highlighted Pixelmatch Diff.</p>
      ${standaloneSections.join('')}
    </div>
    <!-- 2. Summary Table -->`
  );

  const standalonePath = path.join(reportsDir, 'ui-design-validation-standalone-report.html');
  const rootStandalonePath = path.join(root, 'ui-design-validation-standalone-report.html');
  await writeFile(standalonePath, standaloneHtml, 'utf-8');
  await writeFile(rootStandalonePath, standaloneHtml, 'utf-8');

  console.log(`✅ UI Design Validation Report generated at: ${reportPath}`);
  console.log(`✅ Standalone Self-Contained HTML Report generated at: ${standalonePath}`);
}

generateReport().catch(console.error);

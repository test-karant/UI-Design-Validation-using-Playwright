## Plan: Playwright UI and Design Validation

### Goal
Build a Playwright-based automation suite for the Fractional AI Consultant home page that validates UI structure, typography, layout, section consistency, and visual differences against a reference design.

### Assumptions
- Use Playwright with TypeScript.
- Start with the home page at https://qapractical1.sitepreviews.dev/.
- Use the popup credentials: ID = iamdev, Password = letmein.
- If a helper such as page.typography is available in the environment, use it for typography extraction; otherwise fall back to Playwright computed styles via getComputedStyle.

### Folder structure to create
- tests/
  - e2e/
  - pages/
  - utils/
  - data/
- screenshots/
  - baseline/
  - actual/
  - diff/
- reports/
- playwright.config.ts
- package.json
- README.md

### Step-by-step implementation plan
1. Scaffold the project
   - Initialize npm project.
   - Install Playwright and required packages.
   - Create Playwright config and test directory structure.

2. Create reusable test classes and helpers
   - BasePage: common browser/page/wait utilities.
   - LandingPage: locators and methods for header, hero, content sections, footer.
   - VisualComparator: screenshot capture, baseline/actual/diff handling.
   - TypographyHelper: extract font size, font weight, color, and text content.
   - ReportGenerator: create a summary report and table output.

3. Implement login and page setup
   - Open the site.
   - Handle the popup login.
   - Wait for the page to be stable before taking screenshots.
   - Disable or handle dynamic animations if needed.

4. Implement section-based validation
   - Define sections: header, hero, content blocks, footer.
   - For each section, capture baseline and actual screenshots.
   - Compare screenshots and save a diff image.
   - Record section match/mismatch results.

5. Implement typography validation
   - For each important element such as H1, H2, paragraph, and button, collect:
     - font size
     - font weight
     - font color
     - text content
   - Compare the design values with the live values.
   - If page.typography is available, prefer it; otherwise use computed styles.

6. Implement semantic structure validation
   - Verify the heading hierarchy such as H1 -> H2 -> H3.
   - Check if the page uses the expected semantic tags for the design.

7. Implement layout and spacing checks
   - Validate section spacing, alignment, and component consistency.
   - Compare the visual arrangement with the reference design.

8. Generate a report
   - Produce an HTML or markdown-style report.
   - Include section comparison images, a summary table, typography table, semantic tag table, and observations.

9. Add documentation
   - Add setup steps in README.md.
   - Document how to run the suite and how to generate reports.

### Recommended test files
- tests/e2e/landing-page.spec.ts
- tests/pages/landing-page.ts
- tests/utils/visual-comparator.ts
- tests/utils/typography-helper.ts
- tests/utils/report-generator.ts

### Other requirements to keep in mind
- The site may contain dynamic elements, so tests should wait for stability before capturing visuals.
- For visual validation, keep the baseline images in version control and compare against current screenshots.
- If Figma API access is available, use it to collect design values such as fonts and colors, but do not block the Playwright implementation if the token is not ready.
- The test report should clearly highlight mismatches and include screenshots for each section.

### Suggested execution order
1. Create folder structure.
2. Add Playwright config.
3. Create page-object classes.
4. Implement login and basic page navigation.
5. Add visual snapshots and diff generation.
6. Add typography and semantic checks.
7. Add reporting and README.

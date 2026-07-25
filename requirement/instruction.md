# UI / Design Validation using Playwright

## Objective
Build an automation solution using Playwright to validate UI and design consistency of a website by comparing it with a reference Figma design.

This task focuses on real-world UI testing, not just functional checks.

---

## Website Details
* **Website URL:** https://qapractical1.sitepreviews.dev/
* **Popup Access:** 
  * **ID:** `iamdev`
  * **Password:** `letmein`
* **Page to Test:** Fractional AI Consultant Home Page

---

## Reference Design (.fig File)
The design file is shared as a `.fig` file.

### Step 1: Login to Figma
* Go to Figma
* Login using your personal account (Google / Email)

### Step 2: Import the Design File
* Click **Import** on Figma home screen **OR** drag and drop the `.fig` file
* Open the file from your Drafts

### Step 3: Find the Correct Page
* Open the frame named **“Landing Page-1”**
* Use the left panel to locate it

### Step 4: Use Figma API
If you want to extract design data using automation:
* Generate token from Figma settings
* Use API: `https://api.figma.com/v1/files/{file_key}` > Actual: 'https://api.figma.com/v1/files/JHx2EM4RWOzKBlexFxA9Xe'
* Header: `X-Figma-Token: <YOUR_TOKEN>` > 'curl -H "X-Figma-Token: figd_1234567890abcdef..." \
     "https://api.figma.com/v1/files/JHx2EM4RWOzKBlexFxA9Xe"'
     *Figma PAT: <YOUR_FIGMA_PAT_TOKEN_HERE>

This can help you fetch:
* Fonts
* Colors
* Layout details
---

## Task Overview
Create Playwright automation to validate UI and design for the Home Page.

### What to Automate

1. **Section-wise Visual Validation**
   * Divide the page into sections: Header, Hero, Content sections, Footer.
   * For each section:
     * Capture baseline image
     * Capture actual screenshot
     * Compare both
     * Highlight differences
   1. a: Content sections:
         *Hero
         *Why Choose a Fractional AI Consultant?
         *How Your AI Consultant Help Your Business Thrive
         *The Benefits of hiring from Fractional AI Consultant
         *Cost Comparison: Fractional Specialist vs. In-House Hire
         *At Fractional AI Consultant, we make hiring AI consultants accessible and affordable:
         *What Agencies Do with AI Consultants After Hiring Them
         *Why hire from Fractional AI Consultant?
         *What to Expect When You Work with Us
         *Frequently Asked Questions
         *CTA
         *Footer
         *Header

2. **Header & Footer Checks**
   * Logo alignment
   * Menu structure
   * Spacing between items
   * Overall layout

3. **Typography Validation**
   * Compare design vs actual UI: Font size, Font weight, Font color.
   * Check for: Headings (H1, H2, etc.), Paragraphs, Buttons.

4. **Semantic Tag Validation**
   * Check heading structure: `H1` → `H2` → `H3` hierarchy.
   * Match design intent with actual HTML.
   * *Example:* If design shows H1 → page should have H1.

5. **Button & Component Validation**
   * Background color
   * Text color
   * Border radius
   * Consistency across sections

6. **Layout & Spacing**
   * Section spacing (top/bottom)
   * Alignment (left/center/grid)
   * Consistency across sections

7. **Visual Regression**
   * Baseline screenshots
   * Actual screenshots
   * Difference images

---

## Report Requirements

Your report should include:

### 1. Section-wise Comparison
For each section:
* Baseline image
* Actual image
* Difference image

### 2. Summary Table

| Section | Match / Mismatch | Notes |
| :--- | :--- | :--- |
| Header | | |
| Hero | | |
| Content | | |
| Footer | | |

### 3. Typography Comparison

| Element | Design | Actual | Result |
| :--- | :--- | :--- | :---: |
| H1 | 32px Bold | 30px Bold | ❌ |
| H2 | | | |
| Paragraph | | | |
| Button | | | |

### 4. Semantic Tag Comparison

| Section | Design | Actual | Result |
| :--- | :--- | :--- | :---: |
| Hero | H1 | H2 | ❌ |
| Header | | | |
| Footer | | | |

### 5. Observations
* Dynamic elements found
* How you handled them
* Any limitations

### a. Test Report
* HTML report (or similar)
* Screenshots (baseline, actual, diff)

---

## Guidelines
* Combine visual checks with logical validations
* Highlight mismatches clearly
* Handle dynamic elements (animations, sliders, etc.)
* Keep tests stable and reusable

---

## Submission

### 1. GitHub Repository
* Playwright setup
* Test scripts
* Supporting files

### 2. README.md
* Setup steps
* How to run tests
* How to generate report

### 3. Test Report
* HTML report (or similar)
* Screenshots (baseline, actual, diff)

---

## What We Look For
* Clear automation approach
* Practical UI testing mindset
* Handling of real-world issues
* Code quality and structure
* Reporting clarity
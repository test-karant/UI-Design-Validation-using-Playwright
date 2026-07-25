import { Locator, Page } from '@playwright/test';

export interface SectionDefinition {
  /** Human-readable name used in reports */
  name: string;
  /** Filename (without .png) matching the file in screenshots/baseline/ */
  baselineKey: string;
  locator: Locator;
  /**
   * When true, the actual screenshot starts from y=0 (top of the page) and
   * extends to the bottom of this section's bounding box.
   *
   * Use this when the Figma export for a section includes an overlaid header
   * layer — for example the Hero frame in Figma has the header pinned on top.
   * Without this flag the actual would start below the header, so almost all
   * pixels would differ from the Figma export.
   */
  captureFromTop?: boolean;
}

export class LandingPage {
  constructor(private readonly page: Page) {}

  async gotoHomepage(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }

  async handleLogin(): Promise<void> {
    // Basic HTTP auth is handled via playwright.config.ts httpCredentials — no action needed.
    return;
  }

  /**
   * Returns all page sections with locators built from real DOM IDs.
   *
   * How to find an ID: open DevTools → hover the section → the element tooltip
   * shows e.g. "section#why-choose" — use that ID here as page.locator('#why-choose').
   *
   * Sections marked "TODO: verify ID" still need their DevTools ID confirmed.
   * Replace the placeholder selector with the real one once inspected.
   */
  getSections(): SectionDefinition[] {
    const p = this.page;

    return [
      {
        name: 'Header',
        baselineKey: 'Header',
        locator: p.locator('header')                        // <header class="faic-header">
      },
      {
        name: 'Hero',
        baselineKey: 'Hero',
        locator: p.locator('section#banner'),               // <section id="banner" class="hero-section hero-image">
        // The Figma Hero frame has the header overlaid on top of it.
        // captureFromTop: true makes the actual screenshot start at y=0
        // so it includes the header pixels and matches the Figma export.
        captureFromTop: true
      },
      {
        name: 'Why Choose a Fractional AI Consultant?',
        baselineKey: 'Why Choose a Fractional AI Consultant_',
        locator: p.locator('section#why-choose')            // <section id="why-choose" class="why-choose--section section-space">
      },
      {
        name: 'How Your AI Consultant Help Your Business Thrive',
        baselineKey: 'How Your AI Consultant Help Your Business Thrive',
        locator: p.locator('section#ai-consultant-help')    // <section id="ai-consultant-help" class="consultant-specialists">
      },
      {
        name: 'The Benefits of hiring from Fractional AI Consultant',
        baselineKey: 'The Benefits of hiring from Fractional AI Consultant',
        locator: p.locator('section[id="benefits-hiring"]') // <section id="benefits-hiring" class="benefits-hiring">
      },
      {
        name: 'Cost Comparison: Fractional Specialist vs. In-House Hire',
        baselineKey: 'Cost Comparison_ Fractional Specialist vs. In-House Hire',
        locator: p.locator('section#cost-comparison')       // <section id="cost-comparison" class="cost-comparison">
      },
      {
        name: 'At Fractional AI Consultant, we make hiring AI consultants accessible and affordable',
        baselineKey: 'At Fractional AI Consultant, we make hiring AI consultants accessible and affordable_',
        locator: p.locator('section#accessible-affordable') // <section id="accessible-affordable" class="accessible-affordable section-space">
      },
      {
        name: 'What Agencies Do with AI Consultants After Hiring Them',
        baselineKey: 'What Agencies Do with AI Consultants After Hiring Them',
        locator: p.locator('section#agencies')              // <section id="agencies" class="agencies-do section-space">
      },
      {
        name: 'Why hire from Fractional AI Consultant?',
        baselineKey: 'Why hire from Fractional AI Consultant_',
        locator: p.locator('section#why-hire-consultant')   // <section id="why-hire-consultant" class="hire-consultant section-space">
      },
      {
        name: 'What to Expect When You Work with Us',
        baselineKey: 'What to Expect When You Work with Us',
        locator: p.locator('section#expect')                // <section id="expect" class="what-expect">
      },
      {
        name: 'Frequently Asked Questions',
        baselineKey: 'Frequently Asked Questions',
        locator: p.locator('section#faq')                   // <section id="faq" class="faq-block section-space">
      },
      {
        name: 'CTA',
        baselineKey: 'CTA',
        locator: p.locator('section#get-started')           // <section id="get-started" class="get-started section-space">
      },
      {
        name: 'Footer',
        baselineKey: 'Footer',
        locator: p.locator('footer.faic-footer')            // <footer class="faic-footer">
      }
    ];
  }
}

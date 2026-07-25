import { Locator, Page } from '@playwright/test';

export interface TypographyEntry {
  selector: string;
  text: string;
  fontSize: string;
  fontWeight: string;
  color: string;
}

export class TypographyHelper {
  constructor(private readonly page: Page) {}

  async getTypography(locator: Locator): Promise<TypographyEntry> {
    const text = (await locator.innerText()).trim();
    const computedStyle = await locator.evaluate((element) => {
      const style = window.getComputedStyle(element);
      return {
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        color: style.color
      };
    });

    return {
      selector: await locator.evaluate((element) => element.tagName.toLowerCase()),
      text,
      fontSize: computedStyle.fontSize,
      fontWeight: computedStyle.fontWeight,
      color: computedStyle.color
    };
  }
}

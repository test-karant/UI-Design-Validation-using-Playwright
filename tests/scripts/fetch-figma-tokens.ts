/**
 * Run this script once to fetch design tokens from the Figma API and store them locally.
 *
 * Usage:
 *   $env:FIGMA_TOKEN="figd_your_token_here"
 *   npx.cmd ts-node tests/scripts/fetch-figma-tokens.ts
 */
import path from 'path';
import { fetchFigmaDesignTokens, saveFigmaTokens } from '../utils/figma-client';

const token = process.env.FIGMA_TOKEN;

if (!token) {
  console.error('ERROR: FIGMA_TOKEN environment variable is not set.');
  console.error('Set it with: $env:FIGMA_TOKEN="figd_your_token_here"');
  process.exit(1);
}

const outputPath = path.resolve(__dirname, '..', '..', 'tests', 'data', 'figma-design-tokens.json');

(async () => {
  try {
    console.log('Fetching design tokens from Figma API...');
    const tokens = await fetchFigmaDesignTokens(token);
    await saveFigmaTokens(tokens, outputPath);
    console.log(`Typography entries: ${tokens.typography.length}`);
    console.log(`Color entries:      ${tokens.colors.length}`);
  } catch (err) {
    console.error('Failed to fetch Figma tokens:', (err as Error).message);
    process.exit(1);
  }
})();

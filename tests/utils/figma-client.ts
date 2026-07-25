import { mkdir, writeFile } from 'fs/promises';
import https from 'https';
import path from 'path';

export interface FigmaTypographyToken {
  name: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number | string;
  lineHeight: string | number;
  color?: string;
}

export interface FigmaColorToken {
  name: string;
  hex: string;
  rgba: string;
}

export interface FigmaDesignTokens {
  fetchedAt: string;
  fileKey: string;
  typography: FigmaTypographyToken[];
  colors: FigmaColorToken[];
}

const FILE_KEY = 'JHx2EM4RWOzKBlexFxA9Xe';
const FIGMA_API_HOST = 'api.figma.com';

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.round(v * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbaString(r: number, g: number, b: number, a: number): string {
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${a.toFixed(2)})`;
}

function fetchJson(url: string, token: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: FIGMA_API_HOST,
      path: url,
      method: 'GET',
      headers: { 'X-Figma-Token': token }
    };
    https.get(options, (res) => {
      let data = '';
      res.on('data', (chunk: string) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse Figma response: ${(e as Error).message}`));
        }
      });
    }).on('error', reject);
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function traverseNodes(node: any, typographyTokens: FigmaTypographyToken[], colorTokens: FigmaColorToken[]): void {
  if (!node) return;

  if (node.type === 'TEXT' && node.style) {
    const style = node.style;
    const fill = node.fills?.[0];
    let colorHex: string | undefined;
    if (fill?.type === 'SOLID' && fill.color) {
      colorHex = rgbToHex(fill.color.r, fill.color.g, fill.color.b);
    }
    typographyTokens.push({
      name: node.name || 'unknown',
      fontFamily: style.fontFamily || '',
      fontSize: style.fontSize || 0,
      fontWeight: style.fontWeight || 400,
      lineHeight: style.lineHeightPx ? `${style.lineHeightPx}px` : 'normal',
      color: colorHex
    });
  }

  if (node.fills) {
    for (const fill of node.fills) {
      if (fill?.type === 'SOLID' && fill.color) {
        const { r, g, b, a } = fill.color;
        const hex = rgbToHex(r, g, b);
        if (!colorTokens.find((c) => c.hex === hex)) {
          colorTokens.push({
            name: node.name || 'unknown',
            hex,
            rgba: rgbaString(r, g, b, a ?? 1)
          });
        }
      }
    }
  }

  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      traverseNodes(child, typographyTokens, colorTokens);
    }
  }
}

export async function fetchFigmaDesignTokens(figmaToken: string): Promise<FigmaDesignTokens> {
  const url = `/v1/files/${FILE_KEY}`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response = await fetchJson(url, figmaToken) as any;

  const typographyTokens: FigmaTypographyToken[] = [];
  const colorTokens: FigmaColorToken[] = [];

  if (response?.document) {
    traverseNodes(response.document, typographyTokens, colorTokens);
  }

  return {
    fetchedAt: new Date().toISOString(),
    fileKey: FILE_KEY,
    typography: typographyTokens,
    colors: colorTokens
  };
}

export async function saveFigmaTokens(tokens: FigmaDesignTokens, outputPath: string): Promise<void> {
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(tokens, null, 2), 'utf-8');
  console.log(`Figma design tokens saved to: ${outputPath}`);
}

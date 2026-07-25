import https from 'https';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const FIGMA_TOKEN = process.env.FIGMA_TOKEN || '';
const FILE_KEY = 'JHx2EM4RWOzKBlexFxA9Xe';

function fetchFigmaJson(urlPath: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const req = https.get(
      {
        hostname: 'api.figma.com',
        path: urlPath,
        headers: {
          'X-Figma-Token': FIGMA_TOKEN
        }
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
  });
}

function downloadFile(url: string, destPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    https.get(url, (res) => {
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(destPath, () => { });
      reject(err);
    });
  });
}

async function main() {
  console.log('Fetching Figma document node tree...');
  const fileData = await fetchFigmaJson(`/v1/files/${FILE_KEY}`);

  const canvas = fileData.document?.children?.find((c: any) => c.name === 'Landing Page' || c.type === 'CANVAS');
  const frame = canvas?.children?.find((c: any) => c.name === 'Landing Page-1' || c.type === 'FRAME');

  if (!frame) {
    console.error('Landing Page frame not found in Figma file');
    return;
  }

  console.log(`Found Frame: ${frame.name} with ${frame.children?.length ?? 0} child sections`);

  const nodeMap: { [id: string]: string } = {};
  const nodeIds: string[] = [];

  for (const child of frame.children ?? []) {
    if (child.name) {
      nodeMap[child.id] = child.name.trim();
      nodeIds.push(child.id);
      console.log(`  - Node [${child.id}]: ${child.name}`);
    }
  }

  if (nodeIds.length === 0) return;

  console.log(`Fetching export URLs for ${nodeIds.length} nodes from Figma API...`);
  const imagesData = await fetchFigmaJson(`/v1/images/${FILE_KEY}?ids=${nodeIds.join(',')}&format=png&scale=1`);

  const baselineDir = path.resolve(__dirname, '..', '..', 'screenshots', 'baseline');
  if (!fs.existsSync(baselineDir)) {
    fs.mkdirSync(baselineDir, { recursive: true });
  }

  for (const [nodeId, imageUrl] of Object.entries(imagesData.images || {})) {
    const nodeName = nodeMap[nodeId];
    if (nodeName && imageUrl) {
      const safeNodeName = nodeName.replace(/[<>:"/\\|?*]/g, '_').trim();
      const destFile = path.join(baselineDir, `${safeNodeName}.png`);
      console.log(`Downloading Figma export PNG for "${nodeName}" -> ${destFile}`);
      await downloadFile(imageUrl as string, destFile);
    }
  }

  console.log('✅ All Figma baseline images updated directly from Figma API!');
}

main().catch(console.error);

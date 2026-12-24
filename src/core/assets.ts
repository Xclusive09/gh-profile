import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { logger } from './logger.js';
import { errorMessage } from './errors.js';

const RETRIES = 3;
const TIMEOUT_MS = 15_000;

const EXTENSIONS: Record<string, string> = {
  'image/svg+xml': '.svg',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

async function download(
  url: string,
): Promise<{ body: Buffer; extension: string }> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { 'User-Agent': 'gh-profile' },
      });
      if (!response.ok) {
        throw new Error(`Status ${response.status}: ${response.statusText}`);
      }
      const type = response.headers.get('content-type')?.split(';')[0].trim();
      const extension = EXTENSIONS[type ?? ''];
      if (!extension) throw new Error(`Not an image (${type ?? 'no type'})`);
      return { body: Buffer.from(await response.arrayBuffer()), extension };
    } catch (error) {
      if (attempt === RETRIES) throw error;
      await new Promise((r) => setTimeout(r, 2 ** (attempt - 1) * 1000));
    }
  }
}

export interface LocalAssetsResult {
  markdown: string;
  downloaded: number;
  failed: number;
}

/**
 * Download the images a README links to into `assets/` next to the output file
 * and point the README at them. An image that fails keeps its remote URL.
 */
export async function makeAssetsLocal(
  markdown: string,
  outputPath: string,
): Promise<LocalAssetsResult> {
  const assetsDir = path.join(path.dirname(path.resolve(outputPath)), 'assets');
  const imageUrl =
    /(!\[[^\]]*\]\(|<img\b[^>]*?\bsrc=["'])(https?:\/\/[^)"'\s]+)/g;

  const urls = [
    ...new Set([...markdown.matchAll(imageUrl)].map((match) => match[2])),
  ];
  if (urls.length === 0) return { markdown, downloaded: 0, failed: 0 };
  await fs.mkdir(assetsDir, { recursive: true });

  const local = new Map<string, string>();
  await Promise.all(
    urls.map(async (url) => {
      try {
        const { body, extension } = await download(url);
        const hash = crypto.createHash('sha256').update(url).digest('hex');
        const filename = hash.slice(0, 12) + extension;
        await fs.writeFile(path.join(assetsDir, filename), body);
        local.set(url, `./assets/${filename}`);
      } catch (error) {
        logger.warn(`Could not download ${url}: ${errorMessage(error)}`);
      }
    }),
  );

  return {
    markdown: markdown.replace(
      imageUrl,
      (_match, prefix: string, url: string) => prefix + (local.get(url) ?? url),
    ),
    downloaded: local.size,
    failed: urls.length - local.size,
  };
}

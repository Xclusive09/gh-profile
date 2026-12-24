import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeAssetsLocal } from '../src/core/assets.js';

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'gh-profile-'));
});
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  await rm(dir, { recursive: true });
});

it('downloads images, rewrites their URLs, and leaves failures as links', async () => {
  vi.useFakeTimers({
    toFake: ['setTimeout'],
    shouldAdvanceTime: true,
    advanceTimeDelta: 500,
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.includes('broken')
        ? new Response('', { status: 500 })
        : new Response('<svg/>', {
            headers: { 'content-type': 'image/svg+xml; charset=utf-8' },
          }),
    ),
  );
  const markdown = [
    '<img src="https://x.dev/api?u=a" alt="one" />',
    '![two](https://x.dev/api?u=a&b=1)',
    '![three](https://x.dev/broken)',
    '[link](https://x.dev/page)',
  ].join('\n');

  const result = await makeAssetsLocal(markdown, join(dir, 'README.md'));

  expect(result).toMatchObject({ downloaded: 2, failed: 1 });
  expect(result.markdown).toMatch(
    /<img src="\.\/assets\/\w+\.svg" alt="one" \/>/,
  );
  expect(result.markdown).toMatch(/!\[two\]\(\.\/assets\/\w+\.svg\)/);
  expect(result.markdown).toContain('![three](https://x.dev/broken)');
  expect(result.markdown).toContain('[link](https://x.dev/page)');
  expect(await readdir(join(dir, 'assets'))).toHaveLength(2);
});

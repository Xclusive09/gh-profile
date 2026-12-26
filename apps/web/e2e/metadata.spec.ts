import { expect, test } from '@playwright/test';

test('has an icon and a social sharing image', async ({ page, request }) => {
  await page.goto('/site');

  const icon = page.locator('link[rel="icon"]');
  await expect(icon).toHaveAttribute('type', 'image/svg+xml');
  const iconUrl = await icon.getAttribute('href');
  expect((await request.get(iconUrl!)).ok()).toBe(true);

  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  for (const name of ['property="og:image"', 'name="twitter:image"']) {
    const content = await page.locator(`meta[${name}]`).getAttribute('content');
    const url = new URL(content!);
    expect(url.origin).toBe('https://gh-profile.onrender.com');

    const image = await request.get(url.pathname + url.search);
    expect(image.headers()['content-type']).toBe('image/png');
    // The size is in the PNG header.
    const png = await image.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  }
});

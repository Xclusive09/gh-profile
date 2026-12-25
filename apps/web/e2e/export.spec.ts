import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  await page.route(
    (url) => url.origin !== baseURL,
    (route) => route.abort(),
  );
  await page.goto('/editor');
  await page.getByLabel(/GitHub username/).fill('@ada');
  await page.getByRole('button', { name: 'Generate README' }).click();
  await expect(page.getByLabel('README Markdown')).toHaveValue(/Name of ada/);
  await page.getByLabel('README Markdown').fill('My edited text');
});

test('copies the edited text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'My edited text',
  );

  await page.getByLabel('README Markdown').fill('Changed again');
  await expect(
    page.getByRole('button', { name: 'Copy Markdown' }),
  ).toBeVisible();
});

test('says so when the browser blocks copying', async ({ page }) => {
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await page.getByRole('button', { name: 'Copy Markdown' }).click();
  await expect(page.getByText('Your browser blocked copying')).toBeVisible();
});

test('downloads README.md', async ({ page }) => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download README.md' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('README.md');
  expect(await readFile(await download.path(), 'utf-8')).toBe('My edited text');
});

test('guides the user to their profile repository', async ({ page }) => {
  await page.getByText('Put it on your GitHub profile').click();
  await expect(
    page.getByRole('link', { name: 'Create the repository ada/ada' }),
  ).toHaveAttribute(
    'href',
    'https://github.com/new?name=ada&visibility=public',
  );
  await expect(
    page.getByRole('link', { name: 'Edit its README on GitHub' }),
  ).toHaveAttribute('href', 'https://github.com/ada/ada/edit/main/README.md');
});

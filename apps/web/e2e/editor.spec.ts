import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  // Badges and stats images come from other sites; the tests don't need them.
  await page.route(
    (url) => url.origin !== baseURL,
    (route) => route.abort(),
  );
});

async function openEditor(page: Page, template = 'Founder') {
  await page.goto('/');
  await page.getByRole('button', { name: `Use ${template}` }).click();
  await expect(page.getByText(`Template: ${template}`)).toBeVisible();
}

const username = (page: Page) => page.getByLabel(/GitHub username/);
const markdown = (page: Page) => page.getByLabel('README Markdown');
const generate = (page: Page) =>
  page.getByRole('button', { name: /^Generat/ }).click();

test('from the gallery to a generated README', async ({ page }) => {
  await openEditor(page);
  await username(page).fill('https://github.com/ada');
  await page.getByLabel('Tools and frameworks').fill('Next.js, figma');
  await page.getByRole('checkbox', { name: /^Stats/ }).uncheck();
  await generate(page);

  await expect(markdown(page)).toHaveValue(/# Name of ada/);
  await expect(markdown(page)).toHaveValue(/icons\?i=nextjs,figma,ts/);
  await expect(markdown(page)).not.toHaveValue(/Traction/);
  await expect(
    page.getByRole('region', { name: 'Preview' }).getByText('Name of ada'),
  ).toBeVisible();
});

test('pins and excludes repositories', async ({ page }) => {
  await openEditor(page);
  await username(page).fill('ada');
  await generate(page);
  await expect(markdown(page)).toHaveValue(/ada\/project[^]*ada\/notes/);

  const pinned = page.getByLabel('Pinned repositories');
  await pinned.fill('ada/notes');
  await generate(page);
  await expect(page.getByText('Enter repository names only')).toBeVisible();
  await expect(pinned).toBeFocused();

  await pinned.fill('notes');
  await generate(page);
  await expect(markdown(page)).toHaveValue(/ada\/notes[^]*ada\/project/);

  await page.getByLabel('Excluded repositories').fill('project');
  await generate(page);
  await expect(markdown(page)).not.toHaveValue(/ada\/project/);
  await page.reload();
  await expect(pinned).toHaveValue('notes');
  await expect(page.getByLabel('Excluded repositories')).toHaveValue('project');
});

test('asks before replacing edits, and only then', async ({ page }) => {
  await openEditor(page);
  await username(page).fill('ada');
  await generate(page);
  await expect(markdown(page)).toHaveValue(/Name of ada/);

  await username(page).fill('grace');
  await generate(page);
  await expect(markdown(page)).toHaveValue(/Name of grace/);

  await markdown(page).fill('My own words');
  await generate(page);
  const dialog = page.getByRole('dialog', { name: 'Replace your edits?' });
  await dialog.getByRole('button', { name: 'Keep my edits' }).click();
  await expect(markdown(page)).toHaveValue('My own words');

  await generate(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(markdown(page)).toHaveValue('My own words');

  await generate(page);
  await dialog.getByRole('button', { name: 'Replace' }).click();
  await expect(markdown(page)).toHaveValue(/Name of grace/);
});

test('explains problems and keeps the text', async ({ page }) => {
  await openEditor(page);
  await generate(page);
  await expect(page.getByText('Enter a GitHub username')).toBeVisible();
  await expect(username(page)).toBeFocused();

  await username(page).fill('ada');
  await generate(page);
  await expect(markdown(page)).toHaveValue(/Name of ada/);

  const alert = page.locator('form').getByRole('alert');
  await username(page).fill('missing');
  await generate(page);
  await expect(alert).toContainText('"missing" was not found');
  await username(page).fill('limited');
  await generate(page);
  await expect(alert).toContainText('rate limit');
  await page.route('/api/generate', (route) => route.abort());
  await generate(page);
  await expect(alert).toContainText('Could not reach the server');
  await expect(markdown(page)).toHaveValue(/Name of ada/);
});

test('keeps work after a reload', async ({ page }) => {
  await openEditor(page);
  await username(page).fill('ada');
  await generate(page);
  await expect(markdown(page)).toHaveValue(/Name of ada/);
  await markdown(page).fill('My own words');
  await page.reload();
  await expect(markdown(page)).toHaveValue('My own words');
  await expect(username(page)).toHaveValue('ada');
});

test('works on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await openEditor(page);
  await username(page).fill('ada');
  await generate(page);

  const preview = page.getByRole('region', { name: 'Preview' });
  await expect(preview.getByText('Name of ada')).toBeInViewport();
  await expect(markdown(page)).toBeHidden();
  await page.getByRole('button', { name: 'Edit' }).click();
  await expect(markdown(page)).toBeVisible();
  await expect(preview).toBeHidden();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

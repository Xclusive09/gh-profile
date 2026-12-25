import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page, baseURL }) => {
  await page.route(
    (url) => url.origin !== baseURL,
    (route) => route.abort(),
  );
});

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`),
  ).toEqual([]);
}

test('gallery meets WCAG 2.1 AA checks', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button')).not.toHaveCount(0);
  await expectNoViolations(page);
});

for (const width of [1280, 360]) {
  test(`editor meets WCAG 2.1 AA checks at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/editor');
    await expectNoViolations(page);

    const generate = page.getByRole('button', { name: /^Generat/ });
    await generate.click();
    await expect(page.getByText('Enter a GitHub username')).toBeVisible();
    await expectNoViolations(page);

    await page.getByLabel(/GitHub username/).fill('ada');
    await generate.click();
    await expect(page.getByRole('button', { name: 'Copy' })).toBeVisible();
    await page.getByText('Put it on your GitHub profile').click();
    await expectNoViolations(page);

    if (width < 1024) await page.getByRole('button', { name: 'Edit' }).click();
    await page.getByLabel('README Markdown').fill('Changed');
    await generate.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoViolations(page);
  });
}

test('can be used with only the keyboard', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Use Minimal' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Template: Minimal')).toBeVisible();

  const tabTo = async (name: string | RegExp, role: 'textbox' | 'button') => {
    const target = page.getByRole(role, { name });
    for (let i = 0; i < 20; i++) {
      if (await target.evaluate((el) => el === document.activeElement)) return;
      await page.keyboard.press('Tab');
    }
    throw new Error(`Could not reach ${name} with Tab`);
  };
  await tabTo(/GitHub username/, 'textbox');
  await page.keyboard.type('ada');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('README Markdown')).toHaveValue(/Name of ada/);

  await tabTo('README Markdown', 'textbox');
  await page.keyboard.type('Hello ');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('group', { name: 'Rendered README' }),
  ).toBeFocused();
});

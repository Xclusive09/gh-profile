import { renderToStaticMarkup } from 'react-dom/server';
import { listTemplates } from 'gh-profile';
import { describe, expect, it } from 'vitest';
import { ReadmePreview } from '@/components/ReadmePreview';
import { getTemplateOptions } from '@/lib/catalog';

const render = (markdown: string) =>
  renderToStaticMarkup(<ReadmePreview markdown={markdown} />);

describe('ReadmePreview', () => {
  it('removes scripts, event handlers, frames and unsafe links', () => {
    const html = render(
      [
        '<script>alert(1)</script>',
        '<img src="https://x.dev/a.png" onerror="alert(1)">',
        '<iframe src="https://x.dev"></iframe>',
        '<a href="javascript:alert(1)">a</a>',
        '[b](javascript:alert(1))',
        '<p style="position:fixed">c</p>',
      ].join('\n\n'),
    );
    expect(html).toContain('src="https://x.dev/a.png"');
    expect(html).not.toMatch(/script|onerror|iframe|style=/i);
  });

  it('keeps the HTML that templates rely on', () => {
    const html = render(
      '<div align="center">\n\n| A |\n| :--- |\n| 1 |\n\n</div>\n\n[l](https://x.dev)',
    );
    expect(html).toContain('<div align="center">');
    expect(html).toContain('<table');
    expect(html).toContain('href="https://x.dev"');
    expect(html).not.toContain('[object Object]');
  });
});

it('offers every gh-profile template with a rendered preview', async () => {
  const options = await getTemplateOptions();
  expect(options.map((o) => o.id)).toEqual(listTemplates().map((t) => t.id));
  for (const { preview } of options) expect(preview).toContain('The Octocat');
});

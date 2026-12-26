import { describe, expect, it } from 'vitest';
import {
  generateReadme,
  isValidUsername,
  listTemplates,
  renderReadme,
  type Plugin,
} from '../src/index.js';
import { mockData, mockRepo, mockUser } from './fixtures.js';

const templates = listTemplates().map((t) => t.id);

describe('renderReadme', () => {
  it.each(templates)(
    '%s: same input gives the same output',
    async (template) => {
      const first = await renderReadme(mockData(), { template });
      await new Promise((r) => setTimeout(r, 5));
      const second = await renderReadme(mockData(), { template });
      expect(first.markdown).toBe(second.markdown);
    },
  );

  it.each(templates)('%s: escapes HTML in profile text', async (template) => {
    const data = mockData({
      user: mockUser({ name: '<b>x</b>', bio: 'a <script> & "b"\nc' }),
    });
    const { markdown } = await renderReadme(data, { template });
    expect(markdown).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(markdown).not.toContain('<script>');
  });

  it.each(templates)('%s: display options hide sections', async (template) => {
    const { markdown } = await renderReadme(mockData(), {
      template,
      display: { stats: false, languages: false, social: false },
    });
    expect(markdown).not.toContain('api?username=');
    expect(markdown).not.toContain('top-langs');
    expect(markdown).not.toContain('Location');
  });

  it.each(templates)('%s: handles an empty profile', async (template) => {
    const data = mockData({
      user: mockUser({
        name: null,
        bio: null,
        blog: null,
        location: null,
        twitter_username: null,
      }),
      repos: [],
    });
    const { markdown } = await renderReadme(data, { template });
    expect(markdown).not.toMatch(/null|undefined|NaN/);
    expect(markdown).not.toContain('Featured Projects');
    expect(markdown).not.toContain('skillicons.dev');
  });

  it('keeps built-in plugins off unless enabled', async () => {
    const off = await renderReadme(mockData());
    expect(off.activePlugins).toEqual([]);

    const on = await renderReadme(mockData(), { plugins: { socials: true } });
    expect(on.activePlugins).toEqual(['socials']);
    // Without the blank line, GitHub treats the heading as part of the HTML.
    expect(on.markdown).toContain('</div>\n\n## Connect');
    expect(on.markdown).toContain('(https://testuser.dev/)');
  });

  it('does not leak plugin state between calls', async () => {
    const [a, b] = await Promise.all([
      renderReadme(mockData(), { plugins: { stats: true } }),
      renderReadme(mockData(), { plugins: { projects: true } }),
    ]);
    expect(a.activePlugins).toEqual(['stats']);
    expect(b.activePlugins).toEqual(['projects']);
  });

  it('runs every hook of an extra plugin', async () => {
    const plugin: Plugin = {
      metadata: {
        id: 'extra',
        name: 'Extra',
        description: 'd',
        version: '1.0.0',
        author: 'a',
      },
      beforeRender: (context) => {
        context.data.profile.name = 'Changed';
      },
      render: (content) => `${content}\nrendered`,
      afterRender: (content) => `${content}\ndone`,
    };
    const { markdown } = await renderReadme(mockData(), {
      extraPlugins: [plugin],
    });
    expect(markdown).toContain('<h1>Changed</h1>');
    expect(markdown.endsWith('rendered\ndone\n')).toBe(true);
  });

  it('applies tools, pinned and excluded repositories', async () => {
    const { markdown, data } = await renderReadme(mockData(), {
      tools: ['Next.js', 'k8s'],
      pinnedRepos: ['small'],
      excludeRepos: ['Medium'],
    });
    expect(markdown).toContain('icons?i=nextjs,kubernetes,ts"');
    expect(data.stats.topRepos.map((r) => r.name)).toEqual([
      'small',
      'popular',
    ]);
    expect(data.stats.totalStars).toBe(101);
  });

  it('does not feature forks', async () => {
    const data = mockData({
      repos: [mockRepo('mine'), mockRepo('forked', { fork: true })],
    });
    const { markdown } = await renderReadme(data);
    expect(markdown).toContain('repo=mine');
    expect(markdown).not.toContain('repo=forked');
  });

  it('escapes shields.io separators in the location', async () => {
    const data = mockData({ user: mockUser({ location: 'Aix-en_Provence' }) });
    const { markdown } = await renderReadme(data);
    expect(markdown).toContain('badge/Location-Aix--en__Provence-64748b');
  });

  it('ignores a website that is not http(s)', async () => {
    const data = mockData({ user: mockUser({ blog: 'javascript:alert(1)' }) });
    const { markdown } = await renderReadme(data, {
      template: 'showcase',
      plugins: { socials: true },
    });
    expect(markdown).not.toContain('javascript:');
  });

  describe('social accounts', () => {
    const socialAccounts = [
      { provider: 'twitter', url: 'https://x.com/TestUser' },
      { provider: 'linkedin', url: 'https://www.linkedin.com/in/testuser' },
      { provider: 'generic', url: 'https://www.example.org/a_(b)?x=1&y=2' },
      { provider: 'generic', url: 'https://testuser.dev' },
      { provider: 'generic', url: 'javascript:alert(1)' },
    ];
    const withLinks = ['showcase', 'portfolio', 'founder', 'text-only'];

    it.each(withLinks)('%s: links to them once', async (template) => {
      const { markdown } = await renderReadme(mockData({ socialAccounts }), {
        template,
      });
      expect(markdown.match(/linkedin\.com\/in\/testuser/g)).toHaveLength(1);
      expect(markdown).toContain('LinkedIn');
      expect(markdown).toContain('example.org/a_(b)?x=1&');
      expect(markdown.match(/https:\/\/testuser\.dev/g)).toHaveLength(1);
      expect(markdown).toContain('https://twitter.com/testuser');
      expect(markdown).not.toContain('x.com/TestUser');
      expect(markdown).not.toContain('javascript:');
    });

    it.each(withLinks)(
      '%s: hides them with the social links',
      async (template) => {
        const { markdown } = await renderReadme(mockData({ socialAccounts }), {
          template,
          display: { social: false },
        });
        expect(markdown).not.toMatch(/linkedin\.com|example\.org/);
      },
    );

    it('shows them in the socials plugin', async () => {
      const { markdown } = await renderReadme(mockData({ socialAccounts }), {
        template: 'minimal',
        plugins: { socials: true },
      });
      expect(markdown).toContain(
        '[LinkedIn](<https://www.linkedin.com/in/testuser>)',
      );
      expect(markdown).not.toContain('x.com/TestUser');
    });

    it('keeps a Twitter account that the profile field does not have', async () => {
      const { markdown } = await renderReadme(
        mockData({
          user: mockUser({ twitter_username: null }),
          socialAccounts,
        }),
        { template: 'text-only' },
      );
      expect(markdown).toContain('[Twitter](<https://x.com/TestUser>)');
    });
  });

  it('text-only uses no images', async () => {
    const { markdown } = await renderReadme(mockData(), {
      template: 'text-only',
      tools: ['git'],
    });
    expect(markdown).not.toMatch(/<img|!\[/);
    expect(markdown).toContain('git');
  });

  it.each(['portfolio', 'founder', 'text-only'])(
    '%s: escapes repository descriptions',
    async (template) => {
      const data = mockData({
        repos: [mockRepo('a', { description: '<img src=x> | *b*\nc' })],
      });
      const { markdown } = await renderReadme(data, { template });
      expect(markdown).toContain('&lt;img src=x&gt;');
      expect(markdown).not.toContain('<img src=x>');
    },
  );

  it('rejects an unknown template', async () => {
    await expect(
      renderReadme(mockData(), { template: 'nope' }),
    ).rejects.toThrow(/Unknown template: nope/);
  });
});

describe('usernames', () => {
  it('accepts valid and rejects invalid names', async () => {
    expect(['a', 'octo-cat', 'x'.repeat(39)].every(isValidUsername)).toBe(true);
    expect(['', '-a', 'a b', 'a/b', 'x'.repeat(40)].some(isValidUsername)).toBe(
      false,
    );
    await expect(generateReadme('a/b')).rejects.toThrow(
      /Invalid GitHub username/,
    );
  });
});

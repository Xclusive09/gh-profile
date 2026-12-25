import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sampleProfile } from '@/lib/sample-profile';

const github = vi.fn<(url: string) => Response>();

let POST: typeof import('@/app/api/generate/route').POST;

beforeEach(async () => {
  // A fresh module graph, so the cache and the limits start empty.
  vi.resetModules();
  ({ POST } = await import('@/app/api/generate/route'));
  github.mockClear();
  github.mockImplementation((url) =>
    Response.json(
      url.includes('/repos') ? sampleProfile.repos : sampleProfile.user,
    ),
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => github(String(url))),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

async function post(
  body: unknown,
  visitor = '10.0.0.1',
  headers: Record<string, string> = {},
) {
  const response = await POST(
    new NextRequest('http://localhost/api/generate', {
      method: 'POST',
      headers: { 'x-forwarded-for': visitor, ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
  return { status: response.status, body: await response.json() };
}

const valid = { username: 'octocat', template: 'minimal', plugins: [] };

describe('POST /api/generate', () => {
  it('returns the rendered README', async () => {
    const { status, body } = await post(valid);
    expect(status).toBe(200);
    expect(body).toMatchObject({
      success: true,
      metadata: { username: 'octocat', template: 'minimal' },
    });
    expect(body.markdown).toContain('<h1>The Octocat</h1>');
  });

  it('turns on only the requested plugins', async () => {
    const { body } = await post({ ...valid, plugins: ['socials'] });
    expect(body.markdown).toContain('## Connect');
    expect(body.markdown).not.toContain('## GitHub Stats');
  });

  it('applies tools and display options', async () => {
    const { body } = await post({
      ...valid,
      tools: ['Next.js'],
      display: { stats: false, languages: false },
    });
    expect(body.markdown).toContain('icons?i=nextjs"');
    expect(body.markdown).not.toContain('Metrics & Languages');
  });

  it('pins and excludes repositories', async () => {
    const template = 'showcase';
    const before = (await post({ ...valid, template })).body.markdown;
    expect(before).toContain('Hello-World');
    expect(before.indexOf('Hello-World')).toBeLessThan(
      before.indexOf('Spoon-Knife'),
    );

    const pinned = await post({
      ...valid,
      template,
      pinnedRepos: ['spoon-knife'],
    });
    expect(pinned.body.markdown.indexOf('Spoon-Knife')).toBeLessThan(
      pinned.body.markdown.indexOf('Hello-World'),
    );

    const excluded = await post({
      ...valid,
      template,
      excludeRepos: ['hello-world'],
    });
    expect(excluded.body.markdown).not.toContain('Hello-World');
    expect(excluded.body.markdown).toContain('Spoon-Knife');
  });

  it.each([
    [
      'too many pinned repositories',
      { ...valid, pinnedRepos: Array(21).fill('a') },
    ],
    ['an invalid excluded repository', { ...valid, excludeRepos: ['a/b'] }],
    ['too many tools', { ...valid, tools: Array(31).fill('git') }],
    ['malformed JSON', '{bad'],
    ['a missing username', { template: 'minimal' }],
    ['an invalid username', { ...valid, username: 'a/b' }],
    ['an unknown template', { ...valid, template: 'nope' }],
  ])('returns 400 for %s, without calling GitHub', async (_name, body) => {
    const result = await post(body);
    expect(result.status).toBe(400);
    expect(result.body.success).toBe(false);
    expect(result.body.error).toBeTruthy();
    expect(github).not.toHaveBeenCalled();
  });

  it('stops reading a request that is too large', async () => {
    let sent = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        sent++;
        controller.enqueue(new Uint8Array(4096));
      },
    });
    const response = await POST(
      new NextRequest('http://localhost/api/generate', {
        method: 'POST',
        body,
        duplex: 'half',
      }),
    );
    expect(response.status).toBe(413);
    expect(sent).toBeLessThan(10);
    expect(github).not.toHaveBeenCalled();
  });

  it('accepts the largest valid request', async () => {
    const tools = Array.from({ length: 30 }, () => '\u{1F600}'.repeat(20));
    const name = 'a'.repeat(100);
    const pinnedRepos = Array(20).fill(name);
    const excludeRepos = Array(50).fill(name);
    const body = { ...valid, tools, pinnedRepos, excludeRepos };
    expect((await post(body)).status).toBe(200);
  });

  it.each([
    ['404 for an unknown user', 404, {}, 404, /not found/],
    ['429 for a rate limit', 429, {}, 429, /rate limit/],
    [
      '429 for a rate limit reported as 403',
      403,
      { 'x-ratelimit-remaining': '0' },
      429,
      /rate limit/,
    ],
    ["502 when the server's token is rejected", 401, {}, 502, /token/],
  ])('returns %s', async (_name, from, headers, status, message) => {
    github.mockImplementation(() =>
      Response.json({ message: 'x' }, { status: from, headers }),
    );
    const result = await post(valid);
    expect(result.status).toBe(status);
    expect(result.body.error).toMatch(message);
  });

  it('looks a profile up once for repeated and simultaneous requests', async () => {
    await Promise.all([post(valid), post({ ...valid, username: 'OctoCat' })]);
    await post({ ...valid, template: 'showcase' });
    expect(github).toHaveBeenCalledTimes(2); // the user and their repositories
  });

  it('does not cache failures', async () => {
    github.mockImplementation(() =>
      Response.json({ message: 'x' }, { status: 404 }),
    );
    expect((await post(valid)).status).toBe(404);
    github.mockImplementation((url) =>
      Response.json(
        url.includes('/repos') ? sampleProfile.repos : sampleProfile.user,
      ),
    );
    expect((await post(valid)).status).toBe(200);
  });

  it('limits lookups per visitor, not cached results', async () => {
    const lookUp = (n: number, visitor?: string) =>
      post({ ...valid, username: `user-${n}` }, visitor);
    for (let n = 0; n < 20; n++) expect((await lookUp(n)).status).toBe(200);

    const blocked = await lookUp(20);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toMatch(/try again in a few minutes/);
    expect((await lookUp(0)).status).toBe(200);
    expect((await lookUp(20, '10.0.0.2')).status).toBe(200);
  });

  it('ignores a made-up X-Forwarded-For on Render', async () => {
    vi.stubEnv('RENDER', 'true');
    const lookUp = (n: number, address: string) =>
      post({ ...valid, username: `user-${n}` }, `10.0.0.${n}`, {
        'cf-connecting-ip': address,
      });
    for (let n = 0; n < 20; n++) {
      expect((await lookUp(n, '192.0.2.1')).status).toBe(200);
    }
    expect((await lookUp(20, '192.0.2.1')).status).toBe(429);
    expect((await lookUp(20, '192.0.2.2')).status).toBe(200);
  });
});

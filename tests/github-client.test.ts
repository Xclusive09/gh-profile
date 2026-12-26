import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { ExitCode } from '../src/core/errors.js';
import { GitHubClient, toFriendlyError } from '../src/github/client.js';
import { mockRepo, mockUser } from './fixtures.js';

describe('toFriendlyError', () => {
  it.each([
    [{ status: 404 }, /"octocat" was not found/, 404],
    [{ status: 401 }, /rejected the token/, undefined],
    [
      { status: 403, response: { headers: { 'x-ratelimit-remaining': '0' } } },
      /rate limit/,
      429,
    ],
    [{ status: 429 }, /rate limit/, 429],
    [new Error('socket closed'), /Could not fetch.*socket closed/, undefined],
  ])('explains %o', (error, message, status) => {
    const result = toFriendlyError(error, 'octocat');
    expect(result.message).toMatch(message);
    expect(result.code).toBe(ExitCode.NetworkError);
    expect(result.status).toBe(status);
  });
});

describe('fetchAll', () => {
  let server: Server;
  afterEach(() => server.close());

  async function fetchWith(status: number, accounts: unknown) {
    server = createServer((request, response) => {
      const url = request.url ?? '';
      const social = url.endsWith('/social_accounts');
      response.writeHead(social ? status : 200, {
        'content-type': 'application/json',
      });
      const list = url.includes('/repos') ? [mockRepo('demo')] : mockUser();
      response.end(JSON.stringify(social ? accounts : list));
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const { port } = server.address() as AddressInfo;
    const client = new GitHubClient({ apiUrl: `http://127.0.0.1:${port}` });
    return client.fetchAll('testuser');
  }

  it('does not ask for the social accounts of an unknown user', async () => {
    const urls: string[] = [];
    server = createServer((request, response) => {
      urls.push(request.url ?? '');
      response.writeHead(404, { 'content-type': 'application/json' });
      response.end('{}');
    });
    await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
    const { port } = server.address() as AddressInfo;
    const client = new GitHubClient({ apiUrl: `http://127.0.0.1:${port}` });
    await expect(client.fetchAll('nobody')).rejects.toThrow(/not found/);
    await new Promise((done) => setTimeout(done, 200));
    expect(urls.join()).not.toContain('social_accounts');
  });

  it('includes the social accounts', async () => {
    const accounts = [
      { provider: 'linkedin', url: 'https://www.linkedin.com/in/testuser' },
    ];
    const data = await fetchWith(200, accounts);
    expect(data.socialAccounts).toEqual(accounts);
  });

  it('works for a profile without social accounts', async () => {
    expect((await fetchWith(200, [])).socialAccounts).toEqual([]);
  });

  it('still returns the profile when the social accounts fail', async () => {
    const data = await fetchWith(500, { message: 'x' });
    expect(data.user.login).toBe('testuser');
    expect(data.repos).toHaveLength(1);
    expect(data.socialAccounts).toEqual([]);
  });
});

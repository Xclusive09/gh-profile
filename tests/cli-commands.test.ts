import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGenerateCommand } from '../src/cli/commands/generate.js';
import { createPreviewCommand } from '../src/cli/commands/preview.js';
import { ExitCode, GhProfileError } from '../src/core/errors.js';
import { logger } from '../src/core/logger.js';
import type { GitHubRepo, GitHubUser } from '../src/github/types.js';
import { mockRepo, mockUser } from './fixtures.js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function stubGitHubFetch(
  users: Record<string, { user: GitHubUser; repos: GitHubRepo[] }>,
) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const rawUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const { pathname } = new URL(rawUrl);

    const reposMatch = pathname.match(/^\/users\/([^/]+)\/repos$/);
    if (reposMatch) {
      const entry = users[decodeURIComponent(reposMatch[1]!)];
      return entry
        ? jsonResponse(entry.repos, 200)
        : jsonResponse({ message: 'Not Found' }, 404);
    }

    const userMatch = pathname.match(/^\/users\/([^/]+)$/);
    if (userMatch) {
      const entry = users[decodeURIComponent(userMatch[1]!)];
      return entry
        ? jsonResponse(entry.user, 200)
        : jsonResponse({ message: 'Not Found' }, 404);
    }

    return jsonResponse({ message: 'Not Found' }, 404);
  });

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('CLI generate and preview commands', () => {
  const originalCwd = process.cwd();
  const originalIsTTY = Object.getOwnPropertyDescriptor(process.stdin, 'isTTY');
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'gh-profile-cmd-'));
    process.chdir(dir);
    Object.defineProperty(process.stdin, 'isTTY', {
      value: false,
      configurable: true,
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(async () => {
    logger.stop();
    process.chdir(originalCwd);
    if (originalIsTTY) {
      Object.defineProperty(process.stdin, 'isTTY', originalIsTTY);
    }
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    await rm(dir, { recursive: true, force: true });
  });

  it('generate writes the README to the file set with --output', async () => {
    const fetchMock = stubGitHubFetch({
      octocat: {
        user: mockUser({ login: 'octocat', name: 'The Octocat' }),
        repos: [mockRepo('hello-world', { stargazers_count: 42 })],
      },
    });
    const outPath = join(dir, 'nested', 'PROFILE.md');

    await createGenerateCommand().parseAsync(
      ['octocat', '--output', outPath, '--token', 'test-token'],
      { from: 'user' },
    );

    expect(fetchMock).toHaveBeenCalled();
    const content = await readFile(outPath, 'utf-8');
    expect(content).toContain('The Octocat');
    expect(content).toContain('hello-world');
  });

  it('generate refuses to overwrite an existing file without --force when there is no terminal', async () => {
    const fetchMock = stubGitHubFetch({
      octocat: {
        user: mockUser({ login: 'octocat', name: 'The Octocat' }),
        repos: [mockRepo('hello-world')],
      },
    });
    const outPath = join(dir, 'README.md');
    await writeFile(outPath, 'existing content', 'utf-8');

    let caught: unknown;
    try {
      await createGenerateCommand().parseAsync(
        ['octocat', '--output', outPath, '--token', 'test-token'],
        { from: 'user' },
      );
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(GhProfileError);
    expect((caught as GhProfileError).code).toBe(ExitCode.FileSystemError);
    expect((caught as GhProfileError).message).toMatch(
      /File already exists.*--force/,
    );
    expect(await readFile(outPath, 'utf-8')).toBe('existing content');
    expect(fetchMock).not.toHaveBeenCalled();

    // Passing --force overwrites the existing file.
    await createGenerateCommand().parseAsync(
      ['octocat', '--output', outPath, '--force', '--token', 'test-token'],
      { from: 'user' },
    );
    expect(await readFile(outPath, 'utf-8')).toContain('The Octocat');
  });

  it('preview prints the README to stdout without writing a file', async () => {
    const fetchMock = stubGitHubFetch({
      octocat: {
        user: mockUser({ login: 'octocat', name: 'The Octocat' }),
        repos: [mockRepo('hello-world', { stargazers_count: 15 })],
      },
    });
    let printed = '';
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      printed += String(chunk);
      return true;
    });

    await createPreviewCommand().parseAsync(
      ['octocat', '--token', 'test-token'],
      { from: 'user' },
    );

    expect(fetchMock).toHaveBeenCalled();
    expect(printed).toContain('The Octocat');
    expect(printed).toContain('hello-world');
    expect(await readdir(dir)).toEqual([]);
  });

  it('exits with a non-zero error code for an unknown user', async () => {
    stubGitHubFetch({});
    const outPath = join(dir, 'README.md');

    let generateError: unknown;
    try {
      await createGenerateCommand().parseAsync(
        ['unknown-user', '--output', outPath, '--token', 'test-token'],
        { from: 'user' },
      );
    } catch (error) {
      generateError = error;
    }

    expect(generateError).toBeInstanceOf(GhProfileError);
    expect((generateError as GhProfileError).code).toBe(ExitCode.NetworkError);
    expect((generateError as GhProfileError).code).not.toBe(ExitCode.Success);
    expect((generateError as GhProfileError).message).toMatch(
      /GitHub user "unknown-user" was not found/,
    );
    expect(await readdir(dir)).toEqual([]);

    let previewError: unknown;
    try {
      await createPreviewCommand().parseAsync(
        ['unknown-user', '--token', 'test-token'],
        { from: 'user' },
      );
    } catch (error) {
      previewError = error;
    }

    expect(previewError).toBeInstanceOf(GhProfileError);
    expect((previewError as GhProfileError).code).toBe(ExitCode.NetworkError);
    expect((previewError as GhProfileError).code).not.toBe(ExitCode.Success);
  });
});

import { describe, expect, it } from 'vitest';
import { ExitCode } from '../src/core/errors.js';
import { toFriendlyError } from '../src/github/client.js';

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

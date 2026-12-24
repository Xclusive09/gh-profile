import { describe, expect, it } from 'vitest';
import { ExitCode } from '../src/core/errors.js';
import { toFriendlyError } from '../src/github/client.js';

describe('toFriendlyError', () => {
  it.each([
    [{ status: 404 }, /"octocat" was not found/],
    [{ status: 401 }, /rejected the token/],
    [
      { status: 403, response: { headers: { 'x-ratelimit-remaining': '0' } } },
      /rate limit/,
    ],
    [{ status: 429 }, /rate limit/],
    [new Error('socket closed'), /Could not fetch.*socket closed/],
  ])('explains %o', (error, message) => {
    const result = toFriendlyError(error, 'octocat');
    expect(result.message).toMatch(message);
    expect(result.code).toBe(ExitCode.NetworkError);
  });
});

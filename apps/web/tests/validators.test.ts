import { describe, expect, it } from 'vitest';
import {
  findFormError,
  isUsername,
  parseList,
  parseUsername,
} from '@/lib/validators';

const form = {
  username: 'octocat',
  tools: ['git'],
  pinnedRepos: [],
  excludeRepos: [],
};

describe('parseUsername', () => {
  it.each([
    'octocat',
    ' @octocat ',
    'github.com/octocat',
    'https://github.com/octocat',
    'https://www.github.com/octocat/?tab=repositories',
    'http://github.com/octocat/Hello-World#readme',
  ])('reads %s', (input) => {
    expect(parseUsername(input)).toBe('octocat');
  });

  it('leaves other URLs to fail validation', () => {
    const username = parseUsername('https://gitlab.com/octocat');
    expect(isUsername(username)).toBe(false);
    expect(findFormError({ ...form, username })?.field).toBe('username');
  });
});

it('findFormError names the field with a problem', () => {
  expect(findFormError(form)).toBeNull();
  expect(findFormError({ ...form, username: '' })?.field).toBe('username');
  expect(findFormError({ ...form, tools: Array(31).fill('git') })?.field).toBe(
    'tools',
  );
});

describe.each([
  ['pinnedRepos', 20],
  ['excludeRepos', 50],
] as const)('findFormError for %s', (field, limit) => {
  const check = (repos: string[]) => findFormError({ ...form, [field]: repos });

  it('accepts names up to the limits', () => {
    expect(check(['.github', 'my_repo-2.0'])).toBeNull();
    expect(check(Array(limit).fill('a'.repeat(100)))).toBeNull();
  });

  it.each([
    ['too many', Array(limit + 1).fill('a'), `at most ${limit}`],
    ['a name that is too long', ['a'.repeat(101)], '100 characters'],
    ['an owner and a name', ['octocat/hello'], 'names only'],
    ['a name with a space', ['my project'], 'names only'],
  ])('explains %s', (_name, repos, message) => {
    expect(check(repos)).toMatchObject({
      field,
      message: expect.stringContaining(message),
    });
  });
});

it('parseList drops empty items', () => {
  expect(parseList(' react, ,docker,')).toEqual(['react', 'docker']);
});

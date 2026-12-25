import { describe, expect, it } from 'vitest';
import { findFormError, parseTools, parseUsername } from '@/lib/validators';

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
    expect(findFormError(username, [])?.field).toBe('username');
  });
});

it('findFormError names the field with a problem', () => {
  expect(findFormError('octocat', ['git'])).toBeNull();
  expect(findFormError('', [])?.field).toBe('username');
  expect(findFormError('a', Array(31).fill('git'))?.field).toBe('tools');
});

it('parseTools drops empty items', () => {
  expect(parseTools(' react, ,docker,')).toEqual(['react', 'docker']);
});

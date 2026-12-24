import type {
  GitHubData,
  GitHubRepo,
  GitHubUser,
} from '../src/github/types.js';

export function mockUser(overrides: Partial<GitHubUser> = {}): GitHubUser {
  return {
    login: 'testuser',
    id: 1,
    avatar_url: 'https://example.com/a.png',
    html_url: 'https://github.com/testuser',
    name: 'Test User',
    company: null,
    blog: 'testuser.dev',
    location: 'San Francisco',
    email: null,
    bio: 'A developer',
    twitter_username: 'testuser',
    public_repos: 3,
    public_gists: 0,
    followers: 10,
    following: 5,
    created_at: '2020-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

export function mockRepo(
  name: string,
  overrides: Partial<GitHubRepo> = {},
): GitHubRepo {
  return {
    id: 1,
    name,
    full_name: `testuser/${name}`,
    html_url: `https://github.com/testuser/${name}`,
    description: null,
    fork: false,
    created_at: '2021-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    pushed_at: '2024-01-15T00:00:00Z',
    homepage: null,
    size: 1,
    stargazers_count: 1,
    watchers_count: 1,
    language: 'TypeScript',
    forks_count: 0,
    open_issues_count: 0,
    default_branch: 'main',
    topics: [],
    visibility: 'public',
    archived: false,
    ...overrides,
  };
}

export function mockData(overrides: Partial<GitHubData> = {}): GitHubData {
  return {
    user: mockUser(),
    repos: [
      mockRepo('popular', { stargazers_count: 100 }),
      mockRepo('medium', { stargazers_count: 50, language: 'C++' }),
      mockRepo('small', { stargazers_count: 1 }),
    ],
    ...overrides,
  };
}

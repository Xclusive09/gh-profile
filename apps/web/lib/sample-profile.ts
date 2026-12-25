import type { GitHubData, GitHubRepo } from 'gh-profile';

// GitHub's demo account, so the stats images in the previews resolve.
const LOGIN = 'octocat';

function repo(
  name: string,
  description: string,
  language: string,
  stars: number,
  forks: number,
  year: number,
): GitHubRepo {
  return {
    id: 0,
    name,
    full_name: `${LOGIN}/${name}`,
    html_url: `https://github.com/${LOGIN}/${name}`,
    description,
    fork: false,
    created_at: `${year}-03-01T00:00:00Z`,
    updated_at: `${year}-06-01T00:00:00Z`,
    pushed_at: `${year}-06-01T00:00:00Z`,
    homepage: null,
    size: 0,
    stargazers_count: stars,
    watchers_count: stars,
    language,
    forks_count: forks,
    open_issues_count: 0,
    default_branch: 'main',
    topics: [],
    visibility: 'public',
    archived: false,
  };
}

/** Example data for the template previews. */
export const sampleProfile: GitHubData = {
  user: {
    login: LOGIN,
    id: 0,
    avatar_url: `https://github.com/${LOGIN}.png`,
    html_url: `https://github.com/${LOGIN}`,
    name: 'The Octocat',
    company: '@github',
    blog: 'https://github.blog',
    location: 'San Francisco',
    email: null,
    bio: 'Building things and sharing them',
    twitter_username: null,
    public_repos: 4,
    public_gists: 0,
    followers: 1200,
    following: 9,
    created_at: '2011-01-25T18:44:36Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  repos: [
    repo(
      'Hello-World',
      'My first repository on GitHub',
      'TypeScript',
      320,
      48,
      2011,
    ),
    repo(
      'Spoon-Knife',
      'Practice forking and pull requests',
      'HTML',
      210,
      95,
      2014,
    ),
    repo('octocat.github.io', 'My personal website', 'CSS', 84, 12, 2018),
    repo(
      'git-consortium',
      'Notes and tools for working with Git',
      'Go',
      41,
      6,
      2022,
    ),
  ],
};

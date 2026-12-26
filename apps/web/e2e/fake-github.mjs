/**
 * Just enough of the GitHub API for the tests. `missing` does not exist,
 * `limited` hits the rate limit, and every other user is a small profile.
 */
import { createServer } from 'node:http';
import process from 'node:process';

const date = '2020-01-01T00:00:00Z';

function user(login) {
  return {
    login,
    id: 1,
    name: `Name of ${login}`,
    avatar_url: 'https://example.com/avatar.png',
    html_url: `https://github.com/${login}`,
    bio: 'Makes things',
    company: null,
    blog: 'example.com',
    location: 'Lagos',
    email: null,
    twitter_username: null,
    public_repos: 1,
    public_gists: 0,
    followers: 3,
    following: 4,
    created_at: date,
    updated_at: date,
  };
}

function repo(login) {
  return {
    id: 1,
    name: 'project',
    full_name: `${login}/project`,
    html_url: `https://github.com/${login}/project`,
    description: 'A project',
    language: 'TypeScript',
    fork: false,
    archived: false,
    topics: [],
    homepage: null,
    size: 1,
    stargazers_count: 7,
    watchers_count: 7,
    forks_count: 2,
    open_issues_count: 0,
    default_branch: 'main',
    visibility: 'public',
    created_at: date,
    updated_at: date,
    pushed_at: date,
  };
}

createServer((request, response) => {
  const reply = (status, body, headers = {}) => {
    response.writeHead(status, {
      'content-type': 'application/json',
      ...headers,
    });
    response.end(JSON.stringify(body));
  };
  const [, login, list] =
    /^\/users\/([^/?]+)\/?(repos|social_accounts)?/.exec(request.url) ?? [];

  if (!login) return reply(200, {});
  if (login === 'missing') return reply(404, { message: 'Not Found' });
  if (login === 'limited') {
    return reply(403, { message: 'x' }, { 'x-ratelimit-remaining': '0' });
  }
  if (list === 'social_accounts') return reply(200, []);
  return reply(200, list ? [repo(login)] : user(login));
}).listen(Number(process.argv[2]), '127.0.0.1');

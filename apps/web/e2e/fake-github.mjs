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
    public_repos: 2,
    public_gists: 0,
    followers: 3,
    following: 4,
    created_at: date,
    updated_at: date,
  };
}

function repo(login, name, id, stars) {
  return {
    id,
    name,
    full_name: `${login}/${name}`,
    html_url: `https://github.com/${login}/${name}`,
    description: 'A project',
    language: 'TypeScript',
    fork: false,
    archived: false,
    topics: [],
    homepage: null,
    size: 1,
    stargazers_count: stars,
    watchers_count: stars,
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
  const [, login, repos] =
    /^\/users\/([^/?]+)(\/repos)?/.exec(request.url) ?? [];

  if (!login) return reply(200, {});
  if (login === 'missing') return reply(404, { message: 'Not Found' });
  if (login === 'limited') {
    return reply(403, { message: 'x' }, { 'x-ratelimit-remaining': '0' });
  }
  return reply(
    200,
    repos
      ? [repo(login, 'project', 1, 7), repo(login, 'notes', 2, 3)]
      : user(login),
  );
}).listen(Number(process.argv[2]), '127.0.0.1');

import { Octokit } from 'octokit';
import { ExitCode, GhProfileError, errorMessage } from '../core/errors.js';
import type {
  GitHubClientOptions,
  GitHubData,
  GitHubRepo,
  GitHubSocialAccount,
  GitHubUser,
} from './types.js';

const TIMEOUT_MS = 20_000;

export interface FetchOptions {
  includePrivate?: boolean;
}

export class GitHubClient {
  private octokit: Octokit;
  private hasToken: boolean;

  constructor(options: GitHubClientOptions = {}) {
    this.hasToken = Boolean(options.token);
    this.octokit = new Octokit({
      auth: options.token,
      ...(options.apiUrl && { baseUrl: options.apiUrl }),
      request: {
        retries: 1,
        fetch: (url: string, init?: RequestInit) =>
          fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
      },
      // Octokit's default is to sleep until the limit resets, up to an hour.
      throttle: {
        onRateLimit: () => false,
        onSecondaryRateLimit: () => false,
      },
      // The default list, plus 429 so rate limits fail right away.
      retry: { doNotRetry: [400, 401, 403, 404, 410, 422, 429, 451] },
    });
  }

  async getUser(username: string): Promise<GitHubUser> {
    const { data } = await this.octokit.rest.users.getByUsername({ username });
    return data as GitHubUser;
  }

  async getRepos(username: string): Promise<GitHubRepo[]> {
    const repos = await this.octokit.paginate(
      this.octokit.rest.repos.listForUser,
      { username, per_page: 100, sort: 'updated', direction: 'desc' },
    );
    return repos as GitHubRepo[];
  }

  /** Empty when the request fails: a README without these links is still useful. */
  private async getSocialAccounts(
    username: string,
  ): Promise<GitHubSocialAccount[]> {
    try {
      const { data } = await this.octokit.rest.users.listSocialAccountsForUser({
        username,
        request: { retries: 0 },
      });
      return data;
    } catch {
      return [];
    }
  }

  /** Public and private repositories owned by the token's user. */
  private async getOwnRepos(username: string): Promise<GitHubRepo[]> {
    if (!this.hasToken) {
      throw new GhProfileError(
        'Including private repositories requires a GitHub token.',
        ExitCode.ValidationError,
      );
    }
    const { data: viewer } = await this.octokit.rest.users.getAuthenticated();
    if (viewer.login.toLowerCase() !== username.toLowerCase()) {
      throw new GhProfileError(
        `Cannot include private repositories: the token belongs to @${viewer.login}, not @${username}.`,
        ExitCode.ValidationError,
      );
    }
    const repos = await this.octokit.paginate(
      this.octokit.rest.repos.listForAuthenticatedUser,
      { affiliation: 'owner', per_page: 100, sort: 'updated' },
    );
    return repos as GitHubRepo[];
  }

  async fetchAll(
    username: string,
    options: FetchOptions = {},
  ): Promise<GitHubData> {
    try {
      const userRequest = this.getUser(username);
      const [user, repos, socialAccounts] = await Promise.all([
        userRequest,
        options.includePrivate
          ? this.getOwnRepos(username)
          : this.getRepos(username),
        // Not for an unknown user, to save a request.
        userRequest.then(() => this.getSocialAccounts(username)),
      ]);
      return { user, repos, socialAccounts };
    } catch (error) {
      throw toFriendlyError(error, username);
    }
  }
}

export function toFriendlyError(
  error: unknown,
  username: string,
): GhProfileError {
  if (error instanceof GhProfileError) return error;

  const { status, response } = error as {
    status?: number;
    response?: { headers?: Record<string, string | undefined> };
  };
  const wrap = (message: string, httpStatus?: number) =>
    new GhProfileError(message, ExitCode.NetworkError, {
      cause: error,
      status: httpStatus,
    });

  if (status === 404)
    return wrap(`GitHub user "${username}" was not found.`, 404);
  if (status === 401) {
    return wrap('GitHub rejected the token. It may be invalid or expired.');
  }
  const remaining = response?.headers?.['x-ratelimit-remaining'];
  if (status === 429 || (status === 403 && remaining === '0')) {
    const reset = Number(response?.headers?.['x-ratelimit-reset']);
    const when = reset
      ? ` It resets at ${new Date(reset * 1000).toLocaleTimeString()}.`
      : '';
    return wrap(
      `GitHub API rate limit reached.${when} Use --token or GITHUB_TOKEN for a higher limit.`,
      429,
    );
  }
  return wrap(`Could not fetch data from GitHub: ${errorMessage(error)}`);
}

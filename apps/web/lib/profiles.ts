/**
 * GitHub profile lookups for the web app. All visitors share one token, so
 * lookups are cached and limited per visitor. Server only.
 */
import {
  ExitCode,
  fetchProfile,
  GhProfileError,
  type GitHubData,
} from 'gh-profile';
import { ExpiringMap } from './expiring-map';

const TEN_MINUTES = 10 * 60 * 1000;
export const LOOKUPS_PER_VISITOR = 20;

const profiles = new ExpiringMap<Promise<GitHubData>>(TEN_MINUTES, 500);
const lookups = new ExpiringMap<{ count: number }>(TEN_MINUTES, 10_000);

/** Only lookups that reach GitHub count toward a visitor's limit. */
export function getProfile(
  username: string,
  visitor: string,
): Promise<GitHubData> {
  const key = username.toLowerCase();
  const cached = profiles.get(key);
  if (cached) return cached;

  countLookup(visitor);
  // Caching the promise lets simultaneous requests share one lookup.
  const profile = fetchProfile(username, {
    token: process.env.GITHUB_TOKEN,
    apiUrl: process.env.GITHUB_API_URL,
  });
  profiles.set(key, profile);
  profile.catch(() => profiles.delete(key));
  return profile;
}

function countLookup(visitor: string): void {
  const used = lookups.get(visitor);
  if (!used) {
    lookups.set(visitor, { count: 1 });
    return;
  }
  if (used.count >= LOOKUPS_PER_VISITOR) {
    throw new GhProfileError(
      'You have looked up a lot of profiles. Please try again in a few minutes.',
      ExitCode.GeneralError,
      { status: 429 },
    );
  }
  used.count++;
}

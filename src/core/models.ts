export interface SocialAccount {
  /** Such as `linkedin`, or `generic` for a site GitHub does not know. */
  provider: string;
  url: string;
}

export interface Profile {
  username: string;
  name: string;
  avatarUrl: string;
  profileUrl: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter: string | null;
  email: string | null;
  /** Accounts listed on the GitHub profile. May include the Twitter one. */
  socialAccounts?: SocialAccount[];
  followers: number;
  following: number;
  publicRepos: number;
  createdAt: Date;
}

export interface Repository {
  name: string;
  fullName: string;
  url: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  watchers: number;
  issues: number;
  topics: string[];
  homepage: string | null;
  isFork: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  pushedAt: Date;
}

export interface LanguageStats {
  name: string;
  count: number;
  percentage: number;
}

export interface ProfileStats {
  totalStars: number;
  totalForks: number;
  totalRepos: number;
  languages: LanguageStats[];
  topRepos: Repository[];
  recentRepos: Repository[];
}

/** Parts of a template that can be hidden. Everything shows by default. */
export interface DisplayOptions {
  languages?: boolean;
  stats?: boolean;
  social?: boolean;
}

export interface NormalizedData {
  profile: Profile;
  repos: Repository[];
  stats: ProfileStats;
  tools?: string[];
  display?: DisplayOptions;
}

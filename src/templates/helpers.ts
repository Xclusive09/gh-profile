import type { NormalizedData, Profile, Repository } from '../core/models.js';
import { languageIcons } from '../core/sanitize.js';

const STATS_API = 'https://github-readme-stats-one.vercel.app/api';
const THEME = 'theme=dracula&hide_border=true';

/** Escape profile text for use in HTML, on a single line. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\s*[\r\n]+\s*/g, ' ')
    .trim();
}

/** Escape profile text for use in Markdown outside of HTML, on a single line. */
export function escapeMarkdown(text: string): string {
  return escapeHtml(text).replace(/[\\`*_[\]|#~]/g, '\\$&');
}

/** Add https:// to a bare domain. Returns null for anything but http(s). */
export function websiteUrl(blog: string): string | null {
  const value = blog.trim();
  const url = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    return /^https?:$/.test(new URL(url).protocol) ? new URL(url).href : null;
  } catch {
    return null;
  }
}

const PROVIDER_NAMES: Record<string, string> = {
  bluesky: 'Bluesky',
  facebook: 'Facebook',
  hometown: 'Hometown',
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  mastodon: 'Mastodon',
  npm: 'npm',
  reddit: 'Reddit',
  twitch: 'Twitch',
  twitter: 'Twitter',
  youtube: 'YouTube',
};

export interface SocialLink {
  /** The provider's name, or the host name for a site GitHub does not know. */
  label: string;
  url: string;
  logo: string;
}

/** Social accounts to link to, without the website and Twitter links templates already have. */
export function socialLinks(profile: Profile): SocialLink[] {
  const seen = new Set<string>();
  const website = profile.blog && websiteUrl(profile.blog);
  if (website) seen.add(website);

  return (profile.socialAccounts ?? []).flatMap(({ provider, url }) => {
    const href = websiteUrl(url);
    if (!href || seen.has(href) || isOwnTwitter(href, profile.twitter)) {
      return [];
    }
    seen.add(href);
    const name = Object.hasOwn(PROVIDER_NAMES, provider)
      ? PROVIDER_NAMES[provider]
      : undefined;
    return {
      label: name ?? new URL(href).hostname.replace(/^www\./, ''),
      url: href,
      logo: name ? provider : 'link',
    };
  });
}

function isOwnTwitter(href: string, handle: string | null): boolean {
  if (!handle) return false;
  const { hostname, pathname } = new URL(href);
  return (
    /^(www\.|mobile\.)?(twitter|x)\.com$/.test(hostname) &&
    pathname.split('/')[1].toLowerCase() === handle.toLowerCase()
  );
}

interface BadgeOptions {
  label: string;
  value?: string | number;
  color: string;
  logo: string;
  alt: string;
}

export function badge(options: BadgeOptions): string {
  const { label, value, color, logo, alt } = options;
  // Shields.io uses - and _ as separators; doubling makes them literal.
  const encode = (part: string | number) =>
    encodeURIComponent(String(part).replace(/-/g, '--').replace(/_/g, '__'));
  const path = [label, value, color]
    .filter((part) => part !== undefined)
    .map((part) => encode(part))
    .join('-');
  return `<img src="https://img.shields.io/badge/${path}?style=flat-square&logo=${logo}&logoColor=white" alt="${alt}" />`;
}

/** A Markdown section heading followed by a small decorative badge. */
export function heading(
  title: string,
  tag: string,
  logo: string,
  alt: string,
): string {
  return `### ${title} <img src="https://img.shields.io/badge/-${tag}-0f172a?style=flat-square&logo=${logo}&logoColor=white" alt="${alt}" />`;
}

export function locationBadge(location: string, color: string): string {
  return badge({
    label: 'Location',
    value: location,
    color,
    logo: 'google-maps',
    alt: 'location',
  });
}

/** Stars, followers and profile views. */
export function countBadges(
  data: NormalizedData,
  viewsColor: string,
): string[] {
  const { profile, stats } = data;
  return [
    badge({
      label: 'Stars',
      value: stats.totalStars,
      color: 'f59e0b',
      logo: 'github-sponsors',
      alt: 'total stars',
    }),
    badge({
      label: 'Followers',
      value: profile.followers,
      color: '0ea5e9',
      logo: 'github',
      alt: 'followers',
    }),
    `<img src="https://komarev.com/ghpvc/?username=${profile.username}&label=PROFILE+VIEWS&color=${viewsColor}&style=flat-square" alt="profile views" />`,
  ];
}

export function statsCard(username: string, extra = ''): string {
  return `<img src="${STATS_API}?username=${username}&show_icons=true&${THEME}${extra}" alt="GitHub Stats" />`;
}

export function languagesCard(username: string): string {
  return `<img src="${STATS_API}/top-langs/?username=${username}&layout=compact&${THEME}&langs_count=10" alt="Top Languages" />`;
}

export function streakCard(username: string): string {
  return `<img src="https://github-readme-streak-stats.herokuapp.com/?user=${username}&${THEME}" alt="GitHub Streak" />`;
}

export function repoCard(repo: Repository): string {
  const [owner] = repo.fullName.split('/');
  return `<a href="${repo.url}"><img src="${STATS_API}/pin/?username=${owner}&repo=${encodeURIComponent(repo.name)}&${THEME}" alt="${repo.name}" /></a>`;
}

/**
 * Icons for the user's tools plus the languages found in their repositories,
 * or an empty string if there are none.
 */
export function toolIcons(data: NormalizedData): string {
  const languages =
    data.display?.languages === false
      ? []
      : languageIcons(data.stats.languages.map((l) => l.name));
  const icons = [...new Set([...(data.tools ?? []), ...languages])];
  if (icons.length === 0) return '';
  return `<img src="https://skillicons.dev/icons?i=${icons.join(',')}" alt="tools" />`;
}

export function footer(): string {
  return `<div align="center">
  <sub>Generated with <a href="https://github.com/Xclusive09/gh-profile">gh-profile</a></sub>
</div>`;
}

/** Join sections with a blank line, leaving out the empty ones. */
export function joinSections(sections: (string | false)[]): string {
  return sections.filter(Boolean).join('\n\n');
}

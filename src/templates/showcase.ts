import type { NormalizedData } from '../core/models.js';
import {
  badge,
  countBadges,
  escapeHtml,
  footer,
  joinSections,
  languagesCard,
  locationBadge,
  repoCard,
  socialLinks,
  statsCard,
  toolIcons,
  websiteUrl,
} from './helpers.js';
import type { Template } from './types.js';

const COLOR = '0f172a';

function centered(content: string, title?: string): string {
  const heading = title ? `  <h3>${title}</h3>\n\n` : '';
  return `<div align="center">\n${heading}${content}\n</div>\n\n<br>`;
}

function socialBadges({ profile }: NormalizedData): string[] {
  const badges: string[] = [];
  if (profile.location) badges.push(locationBadge(profile.location, COLOR));
  const website = profile.blog && websiteUrl(profile.blog);
  if (website) {
    const image = badge({
      label: 'Portfolio',
      color: COLOR,
      logo: 'google-chrome',
      alt: 'website',
    });
    badges.push(`<a href="${escapeHtml(website)}">${image}</a>`);
  }
  if (profile.twitter) {
    const image = badge({
      label: 'Twitter',
      color: COLOR,
      logo: 'twitter',
      alt: 'twitter',
    });
    badges.push(
      `<a href="https://twitter.com/${encodeURIComponent(profile.twitter)}">${image}</a>`,
    );
  }
  for (const { url, label, logo } of socialLinks(profile)) {
    const image = badge({ label, color: COLOR, logo, alt: label });
    badges.push(`<a href="${escapeHtml(url)}">${image}</a>`);
  }
  return badges;
}

export const showcaseTemplate: Template = {
  metadata: {
    id: 'showcase',
    name: 'Project Showcase',
    description: 'High-impact, premium showcase for professional developers',
    category: 'developer',
    version: '1.0.0',
    author: 'gh-profile',
    source: 'built-in',
  },

  render: (data: NormalizedData): string => {
    const { profile, stats, display } = data;
    const { username } = profile;
    const icons = toolIcons(data);

    const hero = [`  <h1>${escapeHtml(profile.name)}</h1>`];
    if (profile.bio) {
      hero.push(
        `  <p align="center"><strong>${escapeHtml(profile.bio)}</strong></p>`,
      );
    }
    hero.push(`  <p>${countBadges(data, COLOR).join('&nbsp;&nbsp;')}</p>`);

    const socials = display?.social === false ? [] : socialBadges(data);

    const performance = `| Repos | Stars | Forks |
| :--- | :--- | :--- |
| ${profile.publicRepos} | ${stats.totalStars} | ${stats.totalForks} |

  ${statsCard(username, '&include_all_commits=true')}`;

    const showLanguages =
      display?.languages !== false && stats.languages.length > 0;
    const stack = [icons, showLanguages && languagesCard(username)]
      .filter(Boolean)
      .join('\n  <br><br>\n  ');

    const cards = stats.topRepos
      .slice(0, 4)
      .map((repo) => `  ${repoCard(repo)}`)
      .join('\n');

    return joinSections([
      centered(hero.join('\n')),
      socials.length > 0 &&
        centered(`  ${socials.join('&nbsp;&nbsp;')}`, 'Social Connections'),
      display?.stats !== false && centered(performance, 'GitHub Performance'),
      stack && centered(`  ${stack}`, 'Tech Stack'),
      stats.topRepos.length > 0 && centered(cards, 'Featured Projects'),
      '<hr>',
      footer(),
    ]);
  },
};

import type { NormalizedData, Repository } from '../core/models.js';
import {
  badge,
  escapeHtml,
  escapeMarkdown,
  footer,
  joinSections,
  socialLinks,
  toolIcons,
  websiteUrl,
} from './helpers.js';
import type { Template } from './types.js';

const COLOR = '0f172a';

function linkBadge(url: string, label: string, logo: string): string {
  const image = badge({ label, color: COLOR, logo, alt: label });
  return `<a href="${escapeHtml(url)}">${image}</a>`;
}

function contactBadges({ profile }: NormalizedData): string[] {
  const website = profile.blog && websiteUrl(profile.blog);
  return [
    website && linkBadge(website, 'Website', 'google-chrome'),
    profile.twitter &&
      linkBadge(
        `https://twitter.com/${encodeURIComponent(profile.twitter)}`,
        'Twitter',
        'twitter',
      ),
    ...socialLinks(profile).map(({ url, label, logo }) =>
      linkBadge(url, label, logo),
    ),
    profile.email && linkBadge(`mailto:${profile.email}`, 'Email', 'gmail'),
  ].filter((item): item is string => Boolean(item));
}

function projectLine(repo: Repository): string {
  const website = repo.homepage && websiteUrl(repo.homepage);
  const about = repo.description
    ? ` – ${escapeMarkdown(repo.description)}`
    : '';
  const site = website ? ` ([website](<${website}>))` : '';
  return `- **[${escapeMarkdown(repo.name)}](${repo.url})**${about}${site}`;
}

export const founderTemplate: Template = {
  metadata: {
    id: 'founder',
    name: 'Founder',
    description:
      'What you are building, the traction it has, and how to reach you',
    category: 'founder',
    version: '1.0.0',
    author: 'gh-profile',
    source: 'built-in',
  },

  render: (data: NormalizedData): string => {
    const { profile, stats, display } = data;
    const contact = display?.social === false ? [] : contactBadges(data);
    const icons = toolIcons(data);

    const intro = [
      `# ${escapeMarkdown(profile.name)}`,
      profile.company && `**${escapeMarkdown(profile.company)}**`,
      profile.bio && `> ${escapeMarkdown(profile.bio)}`,
    ].filter(Boolean);

    const traction = `## Traction

| Stars | Forks | Followers | Public repos |
| :---: | :---: | :---: | :---: |
| ${stats.totalStars} | ${stats.totalForks} | ${profile.followers} | ${profile.publicRepos} |`;

    return joinSections([
      intro.join('\n\n'),
      contact.length > 0 && `<p>${contact.join('&nbsp;&nbsp;')}</p>`,
      stats.topRepos.length > 0 &&
        `## What I'm Building\n\n${stats.topRepos.map(projectLine).join('\n')}`,
      display?.stats !== false && traction,
      icons && `## Built With\n\n${icons}`,
      '---',
      footer(),
    ]);
  },
};

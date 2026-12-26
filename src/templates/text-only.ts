import type { NormalizedData, Repository } from '../core/models.js';
import {
  escapeMarkdown,
  joinSections,
  socialLinks,
  websiteUrl,
} from './helpers.js';
import type { Template } from './types.js';

function contact({ profile }: NormalizedData): string[] {
  const items: string[] = [];
  if (profile.location) items.push(escapeMarkdown(profile.location));
  const website = profile.blog && websiteUrl(profile.blog);
  if (website) items.push(`[Website](<${website}>)`);
  if (profile.twitter) {
    items.push(
      `[Twitter](https://twitter.com/${encodeURIComponent(profile.twitter)})`,
    );
  }
  for (const { url, label } of socialLinks(profile)) {
    items.push(`[${escapeMarkdown(label)}](<${url}>)`);
  }
  if (profile.email) items.push(`[Email](<mailto:${profile.email}>)`);
  return items;
}

function projectLine(repo: Repository): string {
  const about = repo.description ? `: ${escapeMarkdown(repo.description)}` : '';
  return `- [${escapeMarkdown(repo.name)}](${repo.url})${about}`;
}

export const textOnlyTemplate: Template = {
  metadata: {
    id: 'text-only',
    name: 'Text Only',
    description: 'Plain Markdown with no images, so nothing can fail to load',
    category: 'generic',
    version: '1.0.0',
    author: 'gh-profile',
    source: 'built-in',
  },

  render: (data: NormalizedData): string => {
    const { profile, stats, tools, display } = data;
    const links = display?.social === false ? [] : contact(data);
    const languages =
      display?.languages === false ? [] : stats.languages.slice(0, 5);

    return joinSections([
      `# ${escapeMarkdown(profile.name)}`,
      profile.bio ? escapeMarkdown(profile.bio) : '',
      links.join(' · '),
      stats.topRepos.length > 0 &&
        `## Projects\n\n${stats.topRepos.map(projectLine).join('\n')}`,
      languages.length > 0 &&
        `**Languages:** ${languages.map((l) => `${escapeMarkdown(l.name)} ${l.percentage}%`).join(', ')}`,
      Boolean(tools?.length) && `**Tools:** ${tools!.join(', ')}`,
      display?.stats !== false &&
        `**On GitHub:** ${stats.totalStars} stars, ${profile.followers} followers, ${profile.publicRepos} public repositories`,
      '---',
      'Generated with [gh-profile](https://github.com/Xclusive09/gh-profile)',
    ]);
  },
};

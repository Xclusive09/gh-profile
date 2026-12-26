import { escapeMarkdown, websiteUrl } from '../templates/helpers.js';
import type { Plugin } from './types.js';
import type { NormalizedData } from '../core/models.js';

export const socialsPlugin: Plugin = {
  metadata: {
    id: 'socials',
    name: 'Social Links',
    description: 'Adds social media links to your profile',
    version: '1.0.0',
    author: 'gh-profile',
  },

  render: async (content: string, data: NormalizedData): Promise<string> => {
    const { profile } = data;

    const links: string[] = [];

    if (profile.location) links.push(`🌍 ${escapeMarkdown(profile.location)}`);
    if (profile.company) links.push(`💼 ${escapeMarkdown(profile.company)}`);
    const url = profile.blog && websiteUrl(profile.blog);
    if (profile.blog && url) {
      const label = escapeMarkdown(profile.blog.replace(/^https?:\/\//, ''));
      links.push(`🌐 [${label}](${url})`);
    }
    if (profile.twitter) {
      links.push(
        `🐦 [@${escapeMarkdown(profile.twitter)}](https://twitter.com/${profile.twitter})`,
      );
    }
    if (profile.email) {
      links.push(
        `✉️ [${escapeMarkdown(profile.email)}](mailto:${profile.email})`,
      );
    }

    if (!links.length) {
      return content;
    }

    const socialsSection =
      '\n## Connect\n\n' +
      links.map((link) => `**${link}**`).join('  ·  ') +
      '\n';

    return content + socialsSection;
  },
};

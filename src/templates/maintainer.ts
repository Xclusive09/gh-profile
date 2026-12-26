import type {
  DisplayOptions,
  NormalizedData,
  Repository,
} from '../core/models.js';
import {
  escapeMarkdown,
  footer,
  joinSections,
  toolIcons,
  websiteUrl,
} from './helpers.js';
import type { Template } from './types.js';

function count(value: number, noun: string): string {
  return `${value} ${noun}${value === 1 ? '' : 's'}`;
}

function links({ profile }: NormalizedData): string[] {
  const website = profile.blog && websiteUrl(profile.blog);
  return [
    website && `[Website](<${website}>)`,
    profile.twitter &&
      `[Twitter](https://twitter.com/${encodeURIComponent(profile.twitter)})`,
    profile.email && `[Email](<mailto:${encodeURI(profile.email)}>)`,
  ].filter((item): item is string => Boolean(item));
}

function project(repo: Repository, display?: DisplayOptions): string {
  const website = repo.homepage && websiteUrl(repo.homepage);
  const facts = [
    display?.stats !== false && `⭐ ${count(repo.stars, 'star')}`,
    display?.stats !== false && count(repo.forks, 'fork'),
    display?.languages !== false &&
      repo.language &&
      escapeMarkdown(repo.language),
    website && `[Website](<${website}>)`,
  ].filter(Boolean);
  const topics = repo.topics.map(
    (topic) =>
      `[${escapeMarkdown(`#${topic}`)}](https://github.com/topics/${encodeURIComponent(topic)})`,
  );

  return joinSections([
    `### [${escapeMarkdown(repo.name)}](${repo.url})`,
    Boolean(repo.description) && escapeMarkdown(repo.description ?? ''),
    facts.join(' · '),
    topics.join(' '),
  ]);
}

export const maintainerTemplate: Template = {
  metadata: {
    id: 'maintainer',
    name: 'Maintainer',
    description:
      'The open source projects you maintain, with their stars, forks and topics',
    category: 'developer',
    version: '1.0.0',
    author: 'gh-profile',
    source: 'built-in',
  },

  render: (data: NormalizedData): string => {
    const { profile, stats, display } = data;
    const contact = display?.social === false ? [] : links(data);
    const icons = toolIcons(data);
    const totals = [
      count(stats.totalStars, 'star'),
      count(stats.totalForks, 'fork'),
      count(profile.followers, 'follower'),
    ];

    return joinSections([
      `# ${escapeMarkdown(profile.name)}`,
      Boolean(profile.bio) && escapeMarkdown(profile.bio ?? ''),
      stats.topRepos.length > 0 &&
        `## Projects I Maintain\n\n${stats.topRepos
          .map((repo) => project(repo, display))
          .join('\n\n')}`,
      display?.stats !== false && `## In Total\n\n${totals.join(' · ')}`,
      icons && `## Built With\n\n${icons}`,
      contact.length > 0 && `## Get in Touch\n\n${contact.join(' · ')}`,
      '---',
      footer(),
    ]);
  },
};

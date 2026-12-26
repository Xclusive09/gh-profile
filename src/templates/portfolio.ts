import type { NormalizedData, Repository } from '../core/models.js';
import {
  escapeHtml,
  footer,
  joinSections,
  socialLinks,
  toolIcons,
  websiteUrl,
} from './helpers.js';
import type { Template } from './types.js';

function links({ profile }: NormalizedData): string[] {
  const items: string[] = [];
  const website = profile.blog && websiteUrl(profile.blog);
  if (website) items.push(`<a href="${escapeHtml(website)}">Portfolio</a>`);
  if (profile.twitter) {
    items.push(
      `<a href="https://twitter.com/${encodeURIComponent(profile.twitter)}">Twitter</a>`,
    );
  }
  for (const { url, label } of socialLinks(profile)) {
    items.push(`<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`);
  }
  if (profile.email) {
    items.push(`<a href="mailto:${escapeHtml(profile.email)}">Email</a>`);
  }
  if (profile.location) items.push(escapeHtml(profile.location));
  return items;
}

function projectCell(repo: Repository): string {
  const url = (repo.homepage && websiteUrl(repo.homepage)) || repo.url;
  const lines = [
    `<h3><a href="${escapeHtml(url)}">${escapeHtml(repo.name)}</a></h3>`,
    repo.description && `<p>${escapeHtml(repo.description)}</p>`,
    repo.language && `<sub>${escapeHtml(repo.language)}</sub>`,
  ];
  return `    <td width="50%" valign="top">
${lines
  .filter(Boolean)
  .map((line) => `      ${line}`)
  .join('\n')}
    </td>`;
}

function projectGrid(repos: Repository[]): string {
  const rows: string[] = [];
  for (let i = 0; i < repos.length; i += 2) {
    const cells = repos.slice(i, i + 2).map(projectCell);
    rows.push(`  <tr>\n${cells.join('\n')}\n  </tr>`);
  }
  return `<table>\n${rows.join('\n')}\n</table>`;
}

export const portfolioTemplate: Template = {
  metadata: {
    id: 'portfolio',
    name: 'Portfolio',
    description: 'Your photo, your links and a grid of selected work',
    category: 'designer',
    version: '1.0.0',
    author: 'gh-profile',
    source: 'built-in',
  },

  render: (data: NormalizedData): string => {
    const { profile, stats, display } = data;
    const contact = display?.social === false ? [] : links(data);
    const icons = toolIcons(data);

    const hero = [
      `  <img src="${profile.avatarUrl}" width="140" alt="${escapeHtml(profile.name)}" />`,
      `  <h1>${escapeHtml(profile.name)}</h1>`,
      profile.bio && `  <p>${escapeHtml(profile.bio)}</p>`,
      contact.length > 0 && `  <p>${contact.join(' &nbsp;·&nbsp; ')}</p>`,
    ];

    return joinSections([
      `<div align="center">\n${hero.filter(Boolean).join('\n')}\n</div>`,
      stats.topRepos.length > 0 &&
        `## Selected Work\n\n${projectGrid(stats.topRepos)}`,
      icons && `## Toolbox\n\n${icons}`,
      '---',
      footer(),
    ]);
  },
};

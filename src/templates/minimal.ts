import type { NormalizedData } from '../core/models.js';
import {
  countBadges,
  escapeHtml,
  footer,
  heading,
  joinSections,
  languagesCard,
  locationBadge,
  repoCard,
  statsCard,
  toolIcons,
} from './helpers.js';
import type { Template } from './types.js';

export const minimalTemplate: Template = {
  metadata: {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean, elegant, and professional – focused on simplicity',
    category: 'generic',
    version: '1.0.0',
    author: 'gh-profile',
    source: 'built-in',
  },
  render: (data: NormalizedData): string => {
    const { profile, stats, display } = data;
    const { username } = profile;
    const icons = toolIcons(data);

    const badges = countBadges(data, '64748b');
    if (profile.location && display?.social !== false) {
      badges.unshift(locationBadge(profile.location, '64748b'));
    }
    const header = [
      '<div align="left">',
      `  <h1>${escapeHtml(profile.name)}</h1>`,
      profile.bio && `  <p><em>${escapeHtml(profile.bio)}</em></p>`,
      `  <p>${badges.join('&nbsp;&nbsp;')}</p>`,
      '</div>',
    ];

    const showLanguages =
      display?.languages !== false && stats.languages.length > 0;
    const metrics = `${heading('Metrics & Languages', 'Stats', 'github', 'metrics')}

| Total Repos | Total Stars | Total Forks |
| :--- | :--- | :--- |
| ${profile.publicRepos} | ${stats.totalStars} | ${stats.totalForks} |

<div align="left">
  ${statsCard(username)}${showLanguages ? `\n  ${languagesCard(username)}` : ''}
</div>

<br>`;

    const projects = `${heading('Featured Projects', 'Work', 'star', 'projects')}

<div align="left">
${stats.topRepos
  .slice(0, 4)
  .map((repo) => `  ${repoCard(repo)}`)
  .join('\n')}
</div>`;

    return joinSections([
      header.filter(Boolean).join('\n'),
      icons && `<div align="left">\n  ${icons}\n</div>\n\n<br>`,
      display?.stats !== false && metrics,
      stats.topRepos.length > 0 && projects,
      '---',
      footer(),
    ]);
  },
};

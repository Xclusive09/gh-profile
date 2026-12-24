import type { NormalizedData, Repository } from '../core/models.js';
import {
  countBadges,
  escapeHtml,
  footer,
  heading,
  joinSections,
  languagesCard,
  repoCard,
  statsCard,
  streakCard,
  toolIcons,
} from './helpers.js';
import type { Template } from './types.js';

export const statsHeavyTemplate: Template = {
  metadata: {
    id: 'stats-heavy',
    name: 'Stats Dashboard',
    description:
      'A comprehensive, data-driven dashboard for the analytical developer',
    category: 'developer',
    version: '1.0.0',
    author: 'gh-profile',
    source: 'built-in',
  },

  render: (data: NormalizedData): string => {
    const { profile, repos, stats, display } = data;
    const { username } = profile;
    const icons = toolIcons(data);
    const showStats = display?.stats !== false;
    const showLanguages =
      display?.languages !== false && stats.languages.length > 0;

    const cards = [
      showStats && statsCard(username, '&count_private=true'),
      showLanguages && languagesCard(username),
      showStats && streakCard(username),
    ].filter(Boolean);

    const topLanguages = stats.languages
      .slice(0, 5)
      .map((l) => `${l.name} (${l.percentage}%)`)
      .join(', ');

    const active = countActive(repos);
    const originals = repos.filter((repo) => !repo.isFork).length;

    const metrics = `${heading('Key Metrics', 'Stats', 'chart-bar', 'metrics')}

| Metric | Value | Detail |
| :--- | :--- | :--- |
| **Account Age** | ${accountAge(profile.createdAt)} years | Joined ${profile.createdAt.toISOString().split('T')[0]} |
| **Total Repos** | ${profile.publicRepos} | ${originals} Original |
| **Community** | ${profile.followers} | ${(profile.followers / (profile.following || 1)).toFixed(2)} Ratio |`;

    const insights = `${heading('Repository Insights', 'Insights', 'git-branch', 'insights')}

| Aspect | Count | Detail |
| :--- | :--- | :--- |
| **Total Stars** | ${stats.totalStars} | ${average(stats.totalStars, stats.totalRepos)} avg/repo |
| **Total Forks** | ${stats.totalForks} | ${average(stats.totalForks, stats.totalRepos)} avg/repo |
| **Active Projects** | ${active} | ${Math.round((active / (repos.length || 1)) * 100)}% pushed in the last 3 months |`;

    const timeline = `${heading('Productivity Timeline', 'Timeline', 'clock', 'timeline')}

| Year | New Repos | Stars | Forks |
| :--- | :--- | :--- | :--- |
${timelineRows(repos)}`;

    const projects = `${heading('Featured Projects', 'Projects', 'star', 'top')}

<div align="center">
${stats.topRepos
  .slice(0, 4)
  .map((repo) => `  ${repoCard(repo)}`)
  .join('\n')}
</div>`;

    return joinSections([
      `<div align="center">
  <h1>${escapeHtml(profile.name)} | Analytics Dashboard</h1>
  <p>${countBadges(data, '0f172a').join('&nbsp;&nbsp;')}</p>
</div>`,
      cards.length > 0 &&
        `<div align="center">\n  ${cards.join('\n  ')}\n</div>\n\n<br>`,
      showLanguages &&
        `<p align="center"><strong>Top Languages:</strong> ${topLanguages}</p>`,
      showStats && metrics,
      showStats && insights,
      showStats && repos.length > 0 && timeline,
      icons &&
        `${heading('Tools & Frameworks', 'Tools', 'tools', 'tools')}\n\n<div align="center">\n  ${icons}\n</div>\n\n<br>`,
      stats.topRepos.length > 0 && projects,
      '<hr>',
      footer(),
    ]);
  },
};

function accountAge(created: Date): number {
  const years = (Date.now() - created.getTime()) / (365.25 * 24 * 3600 * 1000);
  return Math.round(years * 10) / 10;
}

function average(total: number, count: number): string {
  return (total / (count || 1)).toFixed(1);
}

function countActive(repos: Repository[]): number {
  const since = new Date();
  since.setMonth(since.getMonth() - 3);
  return repos.filter((r) => !r.isArchived && r.pushedAt > since).length;
}

/** One table row per year in which repositories were created, newest first. */
function timelineRows(repos: Repository[]): string {
  const years = new Map<
    number,
    { count: number; stars: number; forks: number }
  >();
  for (const repo of repos) {
    const year = repo.createdAt.getUTCFullYear();
    const row = years.get(year) ?? { count: 0, stars: 0, forks: 0 };
    row.count++;
    row.stars += repo.stars;
    row.forks += repo.forks;
    years.set(year, row);
  }
  return [...years]
    .sort(([a], [b]) => b - a)
    .map(([year, r]) => `| ${year} | ${r.count} | ${r.stars} | ${r.forks} |`)
    .join('\n');
}

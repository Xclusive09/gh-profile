import { projectsPlugin } from './projects.js';
import { socialsPlugin } from './socials.js';
import { statsPlugin } from './stats.js';
import type { Plugin, PluginMetadata } from './types.js';

/**
 * Off by default: the built-in templates already have their own project, stats
 * and social sections, so enabling these adds a second, plain-Markdown one.
 */
export const builtInPlugins: readonly Plugin[] = [
  projectsPlugin,
  statsPlugin,
  socialsPlugin,
];

export function listPlugins(): PluginMetadata[] {
  return builtInPlugins.map((plugin) => plugin.metadata);
}

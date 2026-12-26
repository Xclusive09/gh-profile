import type { Command } from 'commander';
import { loadConfig } from '../config/loadConfig.js';
import type { Config } from '../config/types.js';
import type { GenerateReadmeOptions } from '../core/generate.js';
import { loadLocalPlugins } from '../plugins/loadPlugins.js';
import { templateRegistry } from '../templates/index.js';

/** Flags shared by `generate` and `preview`. */
export interface ReadmeFlags {
  template?: string;
  token?: string;
  config?: string;
  tools?: string;
  enablePlugin: string[];
  disablePlugin: string[];
}

export function addReadmeFlags(command: Command): Command {
  return command
    .option('-t, --template <name>', 'template to use (default: minimal)')
    .option('--token <token>', 'GitHub token (default: $GITHUB_TOKEN)')
    .option('--tools <list>', 'comma-separated tools, e.g. git,react')
    .option(
      '-c, --config <path>',
      'config file (default: gh-profile.config.json)',
    )
    .option(
      '--enable-plugin <name>',
      'enable a plugin (repeatable)',
      collect,
      [],
    )
    .option(
      '--disable-plugin <name>',
      'disable a plugin (repeatable)',
      collect,
      [],
    );
}

/** Merge flags over the config file. Flags win; disabling wins over enabling. */
export function mergeOptions(
  flags: ReadmeFlags,
  config: Config,
): GenerateReadmeOptions {
  const plugins = { ...config.plugins };
  for (const id of flags.enablePlugin) plugins[id] = true;
  for (const id of flags.disablePlugin) plugins[id] = false;

  return {
    template: flags.template ?? config.template,
    token: flags.token || process.env.GITHUB_TOKEN,
    apiUrl: process.env.GITHUB_API_URL,
    tools: flags.tools !== undefined ? parseList(flags.tools) : config.tools,
    includePrivate: config.github.includePrivate,
    excludeRepos: config.github.excludeRepos,
    pinnedRepos: config.github.pinnedRepos,
    display: {
      languages: config.customize.showLanguages,
      stats: config.customize.showStats,
      social: config.customize.showSocial,
    },
    plugins,
  };
}

/** Read the config, load custom templates and plugins, and merge the flags. */
export async function resolveOptions(
  flags: ReadmeFlags,
): Promise<{ config: Config; options: GenerateReadmeOptions }> {
  const config = await loadConfig({ configPath: flags.config });
  await templateRegistry.loadLocalTemplates(config.templatesPath);
  const options = mergeOptions(flags, config);
  if (config.pluginsPath) {
    options.extraPlugins = await loadLocalPlugins(config.pluginsPath);
  }
  return { config, options };
}

export function parseList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function collect(value: string, previous: string[]): string[] {
  return [...previous, value];
}

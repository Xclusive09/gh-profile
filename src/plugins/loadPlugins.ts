import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { logger } from '../core/logger.js';
import { ExitCode, GhProfileError, errorMessage } from '../core/errors.js';
import { isPlugin, type Plugin } from './types.js';

/**
 * Load custom plugins from a directory. An entry is either a .js/.mjs file or a
 * folder with a package.json `main` or an index.js. A broken plugin is skipped
 * with a warning.
 *
 * This runs the code it finds, so it is only called for a directory the user
 * named in `pluginsPath`.
 */
export async function loadLocalPlugins(directory: string): Promise<Plugin[]> {
  const root = resolve(directory);
  if (!existsSync(root)) {
    throw new GhProfileError(
      `Plugins directory not found: ${root}`,
      ExitCode.ConfigError,
    );
  }

  const plugins: Plugin[] = [];
  const entries = await readdir(root, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const path = join(root, entry.name);
    try {
      const file = entry.isDirectory()
        ? await findEntryPoint(path)
        : /\.m?js$/.test(entry.name)
          ? path
          : null;
      if (!file) continue;

      const module = await import(pathToFileURL(file).href);
      const plugin: unknown = module.default ?? module.plugin;
      if (!isPlugin(plugin)) {
        throw new Error(
          'the default export must have complete metadata and at least one hook',
        );
      }
      plugins.push(plugin);
    } catch (error) {
      logger.warn(`Skipped plugin ${path}: ${errorMessage(error)}`);
    }
  }
  return plugins;
}

async function findEntryPoint(directory: string): Promise<string | null> {
  const manifest = join(directory, 'package.json');
  if (existsSync(manifest)) {
    const { main } = JSON.parse(await readFile(manifest, 'utf-8'));
    if (typeof main === 'string') return join(directory, main);
  }
  const index = join(directory, 'index.js');
  return existsSync(index) ? index : null;
}

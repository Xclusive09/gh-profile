import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { logger } from '../core/logger.js';
import { ExitCode, GhProfileError, errorMessage } from '../core/errors.js';
import type { Config, LoadConfigOptions } from './types.js';

const DEFAULT_CONFIG_NAME = 'gh-profile.config.json';

type Check = (value: unknown) => boolean;
type Shape = { [key: string]: Check | Shape };

const isString: Check = (v) => typeof v === 'string';
const isBoolean: Check = (v) => typeof v === 'boolean';
const isStringArray: Check = (v) => Array.isArray(v) && v.every(isString);
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const SHAPE: Shape = {
  $schemaVersion: (v) => v === 1 || v === 2,
  template: isString,
  output: isString,
  templatesPath: isString,
  pluginsPath: isString,
  tools: isStringArray,
  github: {
    includePrivate: isBoolean,
    excludeRepos: isStringArray,
    pinnedRepos: isStringArray,
  },
  customize: {
    showLanguages: isBoolean,
    showStats: isBoolean,
    showSocial: isBoolean,
    sections: isStringArray,
  },
  plugins: (v) => isObject(v) && Object.values(v).every(isBoolean),
};

function findProblems(value: unknown, shape: Shape, prefix = ''): string[] {
  if (!isObject(value)) {
    return [`${prefix.slice(0, -1) || 'config'} must be an object`];
  }
  return Object.entries(value).flatMap(([key, item]) => {
    const name = prefix + key;
    if (!Object.hasOwn(shape, key)) return [`unknown property "${name}"`];
    const check = shape[key];
    if (typeof check !== 'function') {
      return findProblems(item, check, `${name}.`);
    }
    return check(item) ? [] : [`"${name}" has an invalid value`];
  });
}

/** Read the config file, or return the defaults if there is none. */
export async function loadConfig(
  options: LoadConfigOptions = {},
): Promise<Config> {
  const path = resolve(options.configPath ?? DEFAULT_CONFIG_NAME);
  let parsed: Partial<Config> = {};

  if (existsSync(path)) {
    try {
      parsed = JSON.parse(await readFile(path, 'utf-8'));
    } catch (error) {
      throw new GhProfileError(
        `Could not read ${path}: ${errorMessage(error)}`,
        ExitCode.ConfigError,
      );
    }
    const problems = findProblems(parsed, SHAPE);
    if (problems.length > 0) {
      throw new GhProfileError(
        `Invalid config in ${path}:\n  - ${problems.join('\n  - ')}`,
        ExitCode.ConfigError,
      );
    }
    if (parsed.customize?.sections) {
      logger.warn('Config: "customize.sections" has no effect.');
    }
  } else if (options.configPath) {
    throw new GhProfileError(
      `Config file not found: ${path}`,
      ExitCode.ConfigError,
    );
  }

  return {
    ...parsed,
    github: {
      includePrivate: false,
      excludeRepos: [],
      pinnedRepos: [],
      ...parsed.github,
    },
    customize: {
      showLanguages: true,
      showStats: true,
      showSocial: true,
      ...parsed.customize,
    },
    plugins: { ...parsed.plugins },
  };
}

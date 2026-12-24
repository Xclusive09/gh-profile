import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { writeFile, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import { resolve } from 'path';
import { loadConfig } from '../src/config/loadConfig.js';

const TEST_CONFIG = 'test-gh-profile.config.json';

describe('Config', () => {
  const configPath = resolve(process.cwd(), TEST_CONFIG);

  beforeEach(async () => {
    // Cleanup any existing test config
    if (existsSync(configPath)) {
      await unlink(configPath);
    }
  });

  afterEach(async () => {
    // Cleanup after tests
    if (existsSync(configPath)) {
      await unlink(configPath);
    }
  });

  it('returns defaults when no config exists', async () => {
    const config = await loadConfig();
    expect(config.template).toBeUndefined();
    expect(config.github.includePrivate).toBe(false);
    expect(config.customize.showStats).toBe(true);
    expect(config.plugins).toEqual({});
  });

  it('fails when an explicitly named config is missing', async () => {
    await expect(loadConfig({ configPath: 'nope.json' })).rejects.toThrow(
      /not found/,
    );
  });

  it('accepts a versioned config and fills in missing nested values', async () => {
    await writeFile(
      configPath,
      JSON.stringify({ $schemaVersion: 2, github: { pinnedRepos: ['a'] } }),
    );
    const config = await loadConfig({ configPath: TEST_CONFIG });
    expect(config.github).toEqual({
      includePrivate: false,
      excludeRepos: [],
      pinnedRepos: ['a'],
    });
  });

  it('names every invalid value', async () => {
    await writeFile(
      configPath,
      JSON.stringify({
        plugins: { stats: 'yes' },
        github: { excludeRepos: 'x' },
      }),
    );
    await expect(loadConfig({ configPath: TEST_CONFIG })).rejects.toThrow(
      /"plugins"[\s\S]*"github.excludeRepos"/,
    );
  });

  it('loads valid config file', async () => {
    const testConfig = {
      template: 'showcase',
      output: 'custom.md',
    };

    await writeFile(configPath, JSON.stringify(testConfig));
    const config = await loadConfig({ configPath: TEST_CONFIG });
    expect(config).toMatchObject(testConfig);
  });

  it('throws on invalid JSON', async () => {
    await writeFile(configPath, 'invalid json');
    await expect(loadConfig({ configPath: TEST_CONFIG })).rejects.toThrow();
  });

  it('throws on invalid config properties', async () => {
    const invalidConfig = {
      invalid: 'property',
      template: 'showcase',
    };

    await writeFile(configPath, JSON.stringify(invalidConfig));
    await expect(loadConfig({ configPath: TEST_CONFIG })).rejects.toThrow();
  });
});

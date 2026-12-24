import { Command } from 'commander';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  addReadmeFlags,
  mergeOptions,
  type ReadmeFlags,
} from '../src/cli/options.js';
import { loadConfig } from '../src/config/loadConfig.js';

function parse(...args: string[]): ReadmeFlags {
  return addReadmeFlags(new Command())
    .parse(args, { from: 'user' })
    .opts<ReadmeFlags>();
}

describe('mergeOptions', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('uses the config when no flags are given', async () => {
    const config = {
      ...(await loadConfig()),
      template: 'showcase',
      tools: ['git'],
    };
    const options = mergeOptions(parse(), config);
    expect(options.template).toBe('showcase');
    expect(options.tools).toEqual(['git']);
  });

  it('lets flags win over the config', async () => {
    const config = {
      ...(await loadConfig()),
      template: 'showcase',
      plugins: { stats: true, socials: false },
    };
    const options = mergeOptions(
      parse(
        ...['-t', 'minimal', '--tools', 'git, react,'],
        ...['--enable-plugin', 'socials', '--enable-plugin', 'projects'],
        ...['--disable-plugin', 'stats', '--disable-plugin', 'projects'],
      ),
      config,
    );
    expect(options.template).toBe('minimal');
    expect(options.tools).toEqual(['git', 'react']);
    expect(options.plugins).toEqual({
      stats: false,
      socials: true,
      projects: false,
    });
  });

  it('falls back to GITHUB_TOKEN', async () => {
    vi.stubEnv('GITHUB_TOKEN', 'from-env');
    const config = await loadConfig();
    expect(mergeOptions(parse(), config).token).toBe('from-env');
    expect(mergeOptions(parse('--token', 'flag'), config).token).toBe('flag');
  });
});

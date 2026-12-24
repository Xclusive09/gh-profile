import { createInterface } from 'node:readline/promises';
import { resolve } from 'node:path';
import { Command } from 'commander';
import { makeAssetsLocal } from '../../core/assets.js';
import { ExitCode, GhProfileError } from '../../core/errors.js';
import {
  assertTemplate,
  DEFAULT_TEMPLATE_ID,
  generateReadme,
} from '../../core/generate.js';
import { fileExists, writeOutput } from '../../output/writer.js';
import { listPlugins } from '../../plugins/built-in.js';
import { listTemplates } from '../../templates/index.js';
import { logger } from '../../core/logger.js';
import {
  addReadmeFlags,
  parseList,
  resolveOptions,
  type ReadmeFlags,
} from '../options.js';

interface GenerateFlags extends ReadmeFlags {
  output?: string;
  force: boolean;
  local: boolean;
}

export function createGenerateCommand(): Command {
  const command = new Command('generate')
    .description('Generate a GitHub profile README')
    .argument('<username>', 'GitHub username')
    .option('-o, --output <path>', 'output file (default: ./README.md)')
    .option('-f, --force', 'overwrite an existing file', false)
    .option('-l, --local', 'download images next to the output file', false);

  return addReadmeFlags(command).addHelpText('after', helpText).action(run);
}

async function run(username: string, flags: GenerateFlags): Promise<void> {
  const { config, options } = await resolveOptions(flags);
  const output = flags.output ?? config.output ?? './README.md';

  // Fail on anything we can check before asking questions or using the network.
  assertTemplate(options.template ?? DEFAULT_TEMPLATE_ID);
  if (!flags.force && (await fileExists(resolve(output)))) {
    throw new GhProfileError(
      `File already exists: ${resolve(output)}. Use --force to overwrite.`,
      ExitCode.FileSystemError,
    );
  }

  if (!options.token) {
    logger.warn('No GitHub token: requests are limited to 60 per hour.');
  }
  if (!options.tools && process.stdin.isTTY)
    options.tools = await askForTools();

  logger.start(`Generating README for @${username}`);
  const result = await generateReadme(username, options);
  let { markdown } = result;

  if (flags.local) {
    logger.start('Downloading images');
    const assets = await makeAssetsLocal(markdown, output);
    markdown = assets.markdown;
    logger.success(
      `Downloaded ${assets.downloaded} images` +
        (assets.failed ? ` (${assets.failed} failed, left as links)` : ''),
    );
  }

  const written = await writeOutput(markdown, output, {
    overwrite: flags.force,
  });
  logger.success('README generated');

  const { stats } = result.data;
  logger.box(
    'Summary',
    [
      `User:         @${username}`,
      `Template:     ${result.template}`,
      `Plugins:      ${result.activePlugins.join(', ') || 'none'}`,
      `Output:       ${written.path}${written.overwritten ? ' (overwritten)' : ''}`,
      `Repositories: ${stats.totalRepos}`,
      `Total stars:  ${stats.totalStars}`,
      `Languages:    ${stats.languages.length}`,
    ].join('\n'),
  );
}

async function askForTools(): Promise<string[]> {
  const prompt = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    return parseList(
      await prompt.question(
        '? Your tools and frameworks, comma-separated (Enter to skip): ',
      ),
    );
  } finally {
    prompt.close();
  }
}

function helpText(): string {
  const rows = (items: { id: string; description: string }[]) =>
    items.map((i) => `  ${i.id.padEnd(14)}${i.description}`).join('\n');

  return `
Templates:
${rows(listTemplates())}

Built-in plugins (off by default):
${rows(listPlugins())}

Examples:
  gh-profile generate octocat
  gh-profile generate octocat -t stats-heavy --tools git,react --force
  gh-profile generate octocat --enable-plugin socials`;
}

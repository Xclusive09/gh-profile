import { Command } from 'commander';
import { generateReadme } from '../../core/generate.js';
import { logger } from '../../core/logger.js';
import {
  addReadmeFlags,
  resolveOptions,
  type ReadmeFlags,
} from '../options.js';

export function createPreviewCommand(): Command {
  const command = new Command('preview')
    .description('Print the README without writing a file')
    .argument('<username>', 'GitHub username');

  return addReadmeFlags(command).action(
    async (username: string, flags: ReadmeFlags) => {
      const { options } = await resolveOptions(flags);
      logger.start(`Generating preview for @${username}`);
      const { markdown } = await generateReadme(username, options);
      logger.stop();
      process.stdout.write(markdown);
    },
  );
}

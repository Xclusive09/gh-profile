#!/usr/bin/env node

import { program } from 'commander';
import pkg from '../../package.json' with { type: 'json' };
import { ExitCode, GhProfileError, errorMessage } from '../core/errors.js';
import { createGenerateCommand } from './commands/generate.js';
import { createPreviewCommand } from './commands/preview.js';
import { createTemplatesCommand } from './commands/templates.js';
import { logger } from '../core/logger.js';

program
  .name('gh-profile')
  .description('GitHub profile README generator')
  .version(pkg.version)
  .addCommand(createGenerateCommand())
  .addCommand(createPreviewCommand())
  .addCommand(createTemplatesCommand());

try {
  await program.parseAsync();
} catch (error) {
  logger.error(errorMessage(error));
  process.exitCode =
    error instanceof GhProfileError ? error.code : ExitCode.GeneralError;
}

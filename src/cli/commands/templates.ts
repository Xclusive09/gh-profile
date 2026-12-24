import { Command } from 'commander';
import { loadConfig } from '../../config/loadConfig.js';
import { ExitCode, GhProfileError } from '../../core/errors.js';
import { templateRegistry } from '../../templates/index.js';
import {
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
} from '../../templates/types.js';
import { logger } from '../../core/logger.js';

export function createTemplatesCommand(): Command {
  return new Command('templates')
    .description('List available templates')
    .option('-c, --category <category>', 'filter by category')
    .action(async ({ category }: { category?: string }) => {
      if (
        category &&
        !TEMPLATE_CATEGORIES.includes(category as TemplateCategory)
      ) {
        throw new GhProfileError(
          `Invalid category: "${category}"\nValid categories: ${TEMPLATE_CATEGORIES.join(', ')}`,
          ExitCode.InvalidArguments,
        );
      }

      const config = await loadConfig();
      await templateRegistry.loadLocalTemplates(config.templatesPath);
      const templates = templateRegistry
        .listMetadata()
        .filter((t) => !category || t.category === category);

      if (templates.length === 0) {
        logger.info(`No templates found for category: ${category}`);
        return;
      }

      logger.header(category ? `Templates (${category})` : 'All Templates');
      for (const t of templates) {
        logger.info(`${t.name} (${t.id})`);
        logger.dim(`  Category: ${t.category}`);
        logger.dim(`  ${t.description}`);
        logger.newline();
      }
    });
}

import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { logger } from '../core/logger.js';
import { errorMessage } from '../core/errors.js';
import { founderTemplate } from './founder.js';
import { maintainerTemplate } from './maintainer.js';
import { minimalTemplate } from './minimal.js';
import { portfolioTemplate } from './portfolio.js';
import { showcaseTemplate } from './showcase.js';
import { statsHeavyTemplate } from './stats-heavy.js';
import { textOnlyTemplate } from './text-only.js';
import {
  TEMPLATE_CATEGORIES,
  type Template,
  type TemplateMetadata,
} from './types.js';

const DEFAULT_TEMPLATES_DIR = 'templates';
// Node runs .ts files directly from 22.18 on; older versions need .js or .mjs.
const ENTRY_POINTS = ['index.js', 'index.mjs', 'index.ts'];
const REQUIRED_METADATA = ['id', 'name', 'description', 'category', 'version'];

export class TemplateRegistry {
  private templates = new Map<string, Template>();

  constructor() {
    this.register(minimalTemplate);
    this.register(showcaseTemplate);
    this.register(statsHeavyTemplate);
    this.register(portfolioTemplate);
    this.register(founderTemplate);
    this.register(maintainerTemplate);
    this.register(textOnlyTemplate);
  }

  register(template: Template): void {
    const { id, category } = template.metadata;
    if (this.templates.has(id)) {
      throw new Error(`Template with id '${id}' is already registered`);
    }
    if (!TEMPLATE_CATEGORIES.includes(category)) {
      throw new Error(`Invalid category '${category}' in template '${id}'`);
    }
    this.templates.set(id, template);
  }

  /**
   * Load custom templates: folders with a meta.json and an index file. A broken
   * template is skipped with a warning.
   */
  async loadLocalTemplates(directory?: string): Promise<void> {
    const root = resolve(directory ?? DEFAULT_TEMPLATES_DIR);
    if (!existsSync(root)) {
      if (directory) logger.warn(`Templates directory not found: ${root}`);
      return;
    }

    const entries = await readdir(root, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const path = join(root, entry.name);
      if (!entry.isDirectory() || !existsSync(join(path, 'meta.json')))
        continue;
      try {
        this.register(await loadTemplate(path));
      } catch (error) {
        logger.warn(`Skipped template ${path}: ${errorMessage(error)}`);
      }
    }
  }

  get(id: string): Template | undefined {
    return this.templates.get(id);
  }

  has(id: string): boolean {
    return this.templates.has(id);
  }

  listMetadata(): TemplateMetadata[] {
    return [...this.templates.values()].map((t) => t.metadata);
  }
}

async function loadTemplate(directory: string): Promise<Template> {
  const meta = JSON.parse(
    await readFile(join(directory, 'meta.json'), 'utf-8'),
  ) as TemplateMetadata;
  const missing = REQUIRED_METADATA.filter((field) => !(field in meta));
  if (missing.length > 0) {
    throw new Error(`meta.json is missing: ${missing.join(', ')}`);
  }

  const file = ENTRY_POINTS.map((name) => join(directory, name)).find(
    existsSync,
  );
  if (!file) throw new Error(`none of ${ENTRY_POINTS.join(', ')} found`);

  const module = await import(pathToFileURL(file).href);
  if (typeof module.default !== 'function') {
    throw new Error('the index file must default-export a render function');
  }
  return {
    metadata: { ...meta, source: 'local', path: directory },
    render: module.default,
  };
}

export const templateRegistry = new TemplateRegistry();

export function listTemplates(): TemplateMetadata[] {
  return templateRegistry.listMetadata();
}

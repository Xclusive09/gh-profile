/**
 * Templates and plugins offered by the web app, read from gh-profile.
 * Server only: gh-profile uses Node built-ins.
 */
import { listPlugins, listTemplates, renderReadme } from 'gh-profile';
import type { TemplateOption, ToggleOption } from '@/types';
import { sampleProfile } from './sample-profile';

export function getTemplateOptions(): Promise<TemplateOption[]> {
  return Promise.all(
    listTemplates().map(async ({ id, name, description }) => {
      const { markdown } = await renderReadme(sampleProfile, {
        template: id,
        tools: ['react', 'nodejs', 'docker', 'git'],
      });
      return { id, name, description, preview: markdown };
    }),
  );
}

export function getPluginOptions(): ToggleOption[] {
  return listPlugins().map(({ id, name, description }) => ({
    id,
    name,
    description,
  }));
}

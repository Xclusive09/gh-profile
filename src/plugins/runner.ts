import { logger } from '../core/logger.js';
import { errorMessage } from '../core/errors.js';
import type { NormalizedData } from '../core/models.js';
import { pluginRegistry, type PluginRegistry } from './registry.js';
import type { PluginContext, PluginHook } from './types.js';

/**
 * Runs plugin hooks in registration order. Each plugin gets its own copy of the
 * data, and a plugin that throws is skipped without affecting the others.
 */
export class PluginRunner {
  constructor(private readonly registry: PluginRegistry = pluginRegistry) {}

  /** Changes a plugin makes to `context.data` carry over to the next one. */
  async runBeforeRender(data: NormalizedData): Promise<NormalizedData> {
    let current = data;
    for (const plugin of this.pluginsFor('beforeRender')) {
      const { id } = plugin.metadata;
      try {
        const context: PluginContext = {
          data: structuredClone(current),
          content: '',
          config: this.registry.getConfig(id),
        };
        await plugin.beforeRender!(context);
        if (context.data && typeof context.data === 'object') {
          current = context.data;
        }
      } catch (error) {
        this.warn(id, 'beforeRender', error);
      }
    }
    return current;
  }

  runRender(data: NormalizedData, content: string): Promise<string> {
    return this.runContentHook('render', data, content);
  }

  runAfterRender(data: NormalizedData, content: string): Promise<string> {
    return this.runContentHook('afterRender', data, content);
  }

  private async runContentHook(
    hook: 'render' | 'afterRender',
    data: NormalizedData,
    content: string,
  ): Promise<string> {
    let current = content;
    for (const plugin of this.pluginsFor(hook)) {
      try {
        const result = await plugin[hook]!(current, structuredClone(data));
        if (typeof result === 'string') current = result;
      } catch (error) {
        this.warn(plugin.metadata.id, hook, error);
      }
    }
    return current;
  }

  private pluginsFor(hook: PluginHook) {
    if (!this.registry.isInitialized()) {
      throw new Error('Initialize the plugin registry before running hooks.');
    }
    return this.registry.getPluginsWithHook(hook);
  }

  private warn(id: string, hook: PluginHook, error: unknown): void {
    logger.warn(`Plugin '${id}' failed during ${hook}: ${errorMessage(error)}`);
  }
}

export const pluginRunner = new PluginRunner();

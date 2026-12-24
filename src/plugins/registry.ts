import { logger } from '../core/logger.js';
import { errorMessage } from '../core/errors.js';
import {
  isPlugin,
  type Plugin,
  type PluginHook,
  type PluginOptions,
  type PluginRegistration,
} from './types.js';

const HOOKS: PluginHook[] = ['init', 'beforeRender', 'render', 'afterRender'];

export class PluginRegistry {
  private plugins = new Map<string, PluginRegistration>();
  private initialized = false;

  /** Register a plugin, enabled unless told otherwise. Invalid ones are skipped. */
  register(plugin: Plugin, options: PluginOptions = {}): void {
    if (!isPlugin(plugin)) {
      logger.warn(
        `Skipped an invalid plugin: ${(plugin as Plugin)?.metadata?.id ?? 'unknown'}`,
      );
      return;
    }

    const { id } = plugin.metadata;
    if (this.plugins.has(id)) {
      logger.warn(`Plugin '${id}' is already registered. Skipped.`);
      return;
    }
    const badHook = HOOKS.find(
      (hook) =>
        plugin[hook] !== undefined && typeof plugin[hook] !== 'function',
    );
    if (badHook) {
      logger.warn(`Plugin '${id}' skipped: '${badHook}' must be a function.`);
      return;
    }

    const enabled = options.enabled ?? true;
    this.plugins.set(id, {
      plugin,
      options: { enabled, config: options.config ?? {} },
      enabled,
    });
  }

  /**
   * Apply per-plugin options, then run `init` on the enabled plugins. A plugin
   * whose `init` throws is disabled.
   */
  async initialize(
    pluginOptions: Record<string, PluginOptions> = {},
  ): Promise<void> {
    if (this.initialized) return;

    for (const [id, options] of Object.entries(pluginOptions)) {
      const registration = this.plugins.get(id);
      if (!registration) {
        const known = [...this.plugins.keys()].join(', ') || 'none';
        logger.warn(`Unknown plugin '${id}' ignored. Available: ${known}`);
        continue;
      }
      registration.enabled = options.enabled ?? registration.enabled;
      registration.options = {
        enabled: registration.enabled,
        config: { ...registration.options.config, ...options.config },
      };
    }

    await Promise.all(
      [...this.plugins].map(async ([id, registration]) => {
        if (!registration.enabled) return;
        try {
          await registration.plugin.init?.(registration.options);
        } catch (error) {
          registration.enabled = false;
          logger.warn(
            `Plugin '${id}' failed to start and was disabled: ${errorMessage(error)}`,
          );
        }
      }),
    );
    this.initialized = true;
  }

  getPlugin(id: string): Plugin | undefined {
    return this.plugins.get(id)?.plugin;
  }

  getAllPlugins(): Plugin[] {
    return [...this.plugins.values()].map((r) => r.plugin);
  }

  getEnabledPlugins(): Plugin[] {
    return [...this.plugins.values()]
      .filter((r) => r.enabled)
      .map((r) => r.plugin);
  }

  getPluginsWithHook(hook: PluginHook): Plugin[] {
    return this.getEnabledPlugins().filter((plugin) => plugin[hook]);
  }

  getConfig(id: string): Record<string, unknown> {
    return this.plugins.get(id)?.options.config ?? {};
  }

  enablePlugin(id: string): void {
    this.setEnabled(id, true);
  }

  disablePlugin(id: string): void {
    this.setEnabled(id, false);
  }

  isEnabled(id: string): boolean {
    return this.plugins.get(id)?.enabled ?? false;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  reset(): void {
    this.plugins.clear();
    this.initialized = false;
  }

  private setEnabled(id: string, enabled: boolean): void {
    const registration = this.plugins.get(id);
    if (!registration) return;
    registration.enabled = enabled;
    registration.options.enabled = enabled;
  }
}

export const pluginRegistry = new PluginRegistry();

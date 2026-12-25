import type { GitHubData } from '../github/types.js';
import { GitHubClient } from '../github/client.js';
import { builtInPlugins } from '../plugins/built-in.js';
import { PluginRegistry } from '../plugins/registry.js';
import { PluginRunner } from '../plugins/runner.js';
import type { Plugin, PluginOptions } from '../plugins/types.js';
import { templateRegistry } from '../templates/index.js';
import { ExitCode, GhProfileError } from './errors.js';
import type { DisplayOptions, NormalizedData } from './models.js';
import { normalize } from './normalize.js';
import { sanitizeTechStack } from './sanitize.js';

export const DEFAULT_TEMPLATE_ID = 'minimal';

export interface RenderOptions {
  /** Template id. Defaults to `minimal`. */
  template?: string;
  /** Plugin id -> on/off. Built-in plugins are off unless enabled here. */
  plugins?: Record<string, boolean>;
  /** Additional plugins to register. These are on unless disabled in `plugins`. */
  extraPlugins?: Plugin[];
  /** Tools and frameworks to show, e.g. `['git', 'react']`. */
  tools?: string[];
  /** Repository names to leave out. */
  excludeRepos?: string[];
  /** Repository names to feature first. */
  pinnedRepos?: string[];
  /** Hide parts of the template. */
  display?: DisplayOptions;
}

export interface FetchProfileOptions {
  token?: string;
  /** GitHub API root, for GitHub Enterprise. */
  apiUrl?: string;
  /** Include private repositories. Requires a token owned by `username`. */
  includePrivate?: boolean;
}

export interface GenerateReadmeOptions
  extends RenderOptions, FetchProfileOptions {}

export interface RenderResult {
  markdown: string;
  template: string;
  activePlugins: string[];
  data: NormalizedData;
}

/** GitHub usernames: letters, digits and hyphens, at most 39 characters. */
export function isValidUsername(username: string): boolean {
  return /^[a-z\d][a-z\d-]{0,38}$/i.test(username);
}

export function assertTemplate(id: string): void {
  if (!templateRegistry.has(id)) {
    const available = templateRegistry
      .listMetadata()
      .map((t) => t.id)
      .join(', ');
    throw new GhProfileError(
      `Unknown template: ${id}\nAvailable: ${available}`,
      ExitCode.ValidationError,
    );
  }
}

/**
 * Turn raw GitHub data into a README. Every call uses its own plugin registry,
 * so concurrent calls cannot affect each other.
 */
export async function renderReadme(
  raw: GitHubData,
  options: RenderOptions = {},
): Promise<RenderResult> {
  const templateId = options.template ?? DEFAULT_TEMPLATE_ID;
  assertTemplate(templateId);
  const template = templateRegistry.get(templateId)!;

  const registry = new PluginRegistry();
  for (const plugin of builtInPlugins) {
    registry.register(plugin, { enabled: false });
  }
  for (const plugin of options.extraPlugins ?? []) {
    registry.register(plugin);
  }
  const pluginOptions: Record<string, PluginOptions> = {};
  for (const [id, enabled] of Object.entries(options.plugins ?? {})) {
    pluginOptions[id] = { enabled };
  }
  await registry.initialize(pluginOptions);
  const runner = new PluginRunner(registry);

  let data = normalize(raw, {
    excludeRepos: options.excludeRepos,
    pinnedRepos: options.pinnedRepos,
  });
  if (options.tools?.length) data.tools = sanitizeTechStack(options.tools);
  if (options.display) data.display = options.display;

  data = await runner.runBeforeRender(data);
  // End with a newline so a section a plugin appends is not swallowed by the
  // template's closing HTML block.
  let markdown = template.render(data).trimEnd() + '\n';
  markdown = await runner.runRender(data, markdown);
  markdown = await runner.runAfterRender(data, markdown);

  return {
    markdown: markdown.trimEnd() + '\n',
    template: templateId,
    activePlugins: registry.getEnabledPlugins().map((p) => p.metadata.id),
    data,
  };
}

/** Fetch the data `renderReadme` needs. */
export async function fetchProfile(
  username: string,
  options: FetchProfileOptions = {},
): Promise<GitHubData> {
  if (!isValidUsername(username)) {
    throw new GhProfileError(
      `Invalid GitHub username: "${username}"`,
      ExitCode.ValidationError,
    );
  }
  const client = new GitHubClient({
    token: options.token,
    apiUrl: options.apiUrl,
  });
  return client.fetchAll(username, { includePrivate: options.includePrivate });
}

/** Fetch a GitHub profile and turn it into a README. */
export async function generateReadme(
  username: string,
  options: GenerateReadmeOptions = {},
): Promise<RenderResult> {
  assertTemplate(options.template ?? DEFAULT_TEMPLATE_ID);
  return renderReadme(await fetchProfile(username, options), options);
}

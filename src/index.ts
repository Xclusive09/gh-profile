/** Public library API, shared by the CLI and the web app. */
export {
  assertTemplate,
  fetchProfile,
  generateReadme,
  renderReadme,
  isValidUsername,
  DEFAULT_TEMPLATE_ID,
} from './core/generate.js';
export type {
  FetchProfileOptions,
  GenerateReadmeOptions,
  RenderOptions,
  RenderResult,
} from './core/generate.js';

export { ExitCode, GhProfileError } from './core/errors.js';
export type {
  DisplayOptions,
  LanguageStats,
  NormalizedData,
  Profile,
  ProfileStats,
  Repository,
} from './core/models.js';
export type { GitHubData, GitHubRepo, GitHubUser } from './github/types.js';

export { listTemplates, templateRegistry } from './templates/index.js';
export type {
  Template,
  TemplateCategory,
  TemplateFunction,
  TemplateMetadata,
} from './templates/types.js';

export { listPlugins } from './plugins/built-in.js';
export type {
  Plugin,
  PluginContext,
  PluginMetadata,
  PluginOptions,
} from './plugins/types.js';

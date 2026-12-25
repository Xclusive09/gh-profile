/** Common names mapped to skillicons.dev icon ids. */
const ICON_ALIASES: Record<string, string> = {
  // Frameworks
  'next.js': 'nextjs',
  next: 'nextjs',
  'nest.js': 'nestjs',
  nest: 'nestjs',
  'vue.js': 'vue',
  vuejs: 'vue',
  'nuxt.js': 'nuxtjs',
  nuxt: 'nuxtjs',
  'react.js': 'react',
  reactjs: 'react',
  'node.js': 'nodejs',
  node: 'nodejs',
  'express.js': 'express',
  'spring boot': 'spring',
  springboot: 'spring',
  'ruby on rails': 'rails',
  'angular.js': 'angular',
  angularjs: 'angular',
  'd3.js': 'd3',
  solid: 'solidjs',

  // Languages
  'c++': 'cpp',
  'c#': 'cs',
  csharp: 'cs',
  'c sharp': 'cs',
  '.net': 'dotnet',
  golang: 'go',
  javascript: 'js',
  typescript: 'ts',
  python: 'py',
  html5: 'html',
  css3: 'css',
  shell: 'bash',
  zsh: 'bash',
  scss: 'sass',
  dockerfile: 'docker',

  // Databases, tools, and cloud
  sqlite3: 'sqlite',
  psql: 'postgres',
  'apache kafka': 'kafka',
  'apache maven': 'maven',
  'visual studio code': 'vscode',
  'vs code': 'vscode',
  intellij: 'idea',
  'intellij idea': 'idea',
  nvim: 'neovim',
  'sublime text': 'sublime',
  'amazon web services': 'aws',
  'google cloud': 'gcp',
  'google cloud platform': 'gcp',
  'microsoft azure': 'azure',
  'cloudflare workers': 'workers',
  k8s: 'kubernetes',
};

/** Repository languages that have an icon, by icon id. */
const LANGUAGE_ICONS = new Set(
  (
    'bash c clojure cpp cs css dart docker elixir go haskell html java js ' +
    'julia kotlin lua perl php powershell py r ruby rust sass scala ' +
    'solidity svelte swift ts vue'
  ).split(' '),
);

/**
 * Turn user-entered tools into skillicons.dev ids: drops anything in
 * parentheses ("aws(ec2)" -> "aws"), resolves aliases ("next.js" -> "nextjs"),
 * and removes duplicates.
 */
export function sanitizeTechStack(inputs: string[]): string[] {
  const ids = inputs.map((input) => {
    const name = input
      .toLowerCase()
      .replace(/\(.*\)/, '')
      .trim();
    // The ids go into a URL, so keep only characters an id can contain.
    return ICON_ALIASES[name] ?? name.replace(/[^a-z0-9]/g, '');
  });
  return [...new Set(ids.filter(Boolean))];
}

/** Icon ids for repository languages. Languages without an icon are dropped. */
export function languageIcons(languages: string[]): string[] {
  const ids = languages.map((language) => {
    const name = language.toLowerCase().trim();
    return ICON_ALIASES[name] ?? name;
  });
  return [...new Set(ids.filter((id) => LANGUAGE_ICONS.has(id)))];
}

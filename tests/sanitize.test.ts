import { describe, expect, it } from 'vitest';
import { languageIcons, sanitizeTechStack } from '../src/core/sanitize.js';

describe('sanitizeTechStack', () => {
  it('maps common tool names to skillicons.dev ids', () => {
    expect(
      sanitizeTechStack([
        'HTML5',
        'CSS3',
        'Spring Boot',
        'Ruby on Rails',
        'Visual Studio Code',
      ]),
    ).toEqual(['html', 'css', 'spring', 'rails', 'vscode']);
  });

  it('recognizes additional framework, language, database, editor, and cloud aliases', () => {
    expect(
      sanitizeTechStack([
        'SpringBoot',
        'AngularJS',
        'D3.js',
        'Solid',
        'CSharp',
        'zsh',
        'SQLite3',
        'psql',
        'Apache Kafka',
        'Apache Maven',
        'VS Code',
        'IntelliJ IDEA',
        'nvim',
        'Sublime Text',
        'Google Cloud Platform',
        'Microsoft Azure',
        'Cloudflare Workers',
      ]),
    ).toEqual([
      'spring',
      'angular',
      'd3',
      'solidjs',
      'cs',
      'bash',
      'sqlite',
      'postgres',
      'kafka',
      'maven',
      'vscode',
      'idea',
      'neovim',
      'sublime',
      'gcp',
      'azure',
      'workers',
    ]);
  });

  it('deduplicates aliases that resolve to the same icon id', () => {
    expect(
      sanitizeTechStack([
        'HTML5',
        'html',
        'Visual Studio Code',
        'VS Code',
        'vscode',
        'Spring Boot',
        'spring',
      ]),
    ).toEqual(['html', 'vscode', 'spring']);
  });
});

describe('languageIcons', () => {
  it('maps aliased repository languages and drops unknown ones', () => {
    expect(
      languageIcons(['HTML5', 'CSS3', 'CSharp', 'Shell', 'UnknownLang']),
    ).toEqual(['html', 'css', 'cs', 'bash']);
  });
});

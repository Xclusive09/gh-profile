export interface Config {
  /** 1 or 2. Both have the same shape; the field is optional. */
  $schemaVersion?: number;
  template?: string;
  output?: string;
  /** Folder with custom templates. Defaults to `templates`. */
  templatesPath?: string;
  /** Folder with custom plugins. Nothing is loaded unless this is set. */
  pluginsPath?: string;
  /** Tools and frameworks to show. Skips the interactive question. */
  tools?: string[];

  github: {
    includePrivate: boolean;
    excludeRepos: string[];
    pinnedRepos: string[];
  };

  customize: {
    showLanguages: boolean;
    showStats: boolean;
    showSocial: boolean;
    /** Accepted for compatibility with 1.0 configs. Has no effect. */
    sections?: string[];
  };

  /** Plugin id -> on/off. */
  plugins: Record<string, boolean>;
}

export interface LoadConfigOptions {
  configPath?: string;
}

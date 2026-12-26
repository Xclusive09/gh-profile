# Changelog

All notable changes to this project will be documented in this file.

This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html) (semver):

- **MAJOR**: Breaking changes (incompatible API/config/plugin changes)
- **MINOR**: Backwards-compatible new features
- **PATCH**: Backwards-compatible bug fixes, docs, or internal improvements

---

## [1.1.0] - Unreleased

### Fixed

- Built-in plugins were never registered, and `--enable-plugin` / `--disable-plugin` were ignored
- `template` and `output` from the config file were always overridden by flag defaults
- `github.*` and `customize.show*` config options had no effect
- Configs with `$schemaVersion` were rejected
- `beforeRender` and `afterRender` plugin hooks never ran from the CLI
- A plugin that failed to start ended the whole process
- Without a terminal (CI, pipes), `generate` exited successfully without writing a file
- Reaching the GitHub rate limit could hang the command
- Compiled builds could not load custom templates written in JavaScript
- Names and bios containing HTML, locations containing `-` or `_`, and websites without `https://` broke the output
- A section added by a plugin could be swallowed by the template's closing HTML
- `minimal` and `stats-heavy` featured forks and archived repositories

### Added

- `--tools` and `--config` flags; `tools` and `pluginsPath` config options
- `preview` accepts the same template, tools, plugin and config options as `generate`
- `portfolio`, `founder` and `text-only` templates
- Social accounts from the GitHub profile, such as LinkedIn and Mastodon, in the templates with links and in the `socials` plugin
- `GITHUB_API_URL` for GitHub Enterprise, and a time limit on GitHub requests
- `includePrivate`, for a token that belongs to the same user
- Available on npm as `gh-profile-cli`
- Library API: `import { generateReadme } from 'gh-profile-cli'`
- Specific messages and exit codes for unknown users, bad tokens, rate limits and invalid configs
- `--local` downloads the README's images into `assets/`
- **Resilience-First Architecture**: Implemented **Hybrid Rendering** across all templates. All dynamic image sections (Stats, Languages, Performance) now include Markdown text/table fallbacks to ensure profile readability during external service outages.
- **Stable Core Metrics**: Shifted total stars, forks, and followers to `shields.io` badges for guaranteed reliability.

### Changed

- Built-in plugins are off by default, because the templates already have those sections
- The same data gives the same README; image URLs no longer contain a timestamp
- Removed table columns that always said "Active", and tool icons the user never listed
- `customize.sections` never worked and now prints a warning
- **v1.0.0 Aesthetic Finalization**: Comprehensive update to `minimal`, `stats-heavy`, and `showcase` for a professional, "boostfull" look.
- **Interactive Tech Stack**: The CLI now prompts you to enter your favorite tools and frameworks (e.g., `git,react,docker`) during profile generation, ensuring your specific stack is highlighted.
- **Provider Swap**: Replaced `github-readme-stats` with `github-readme-stats-one` to resolve service outages.
- **Frameworks & Tools**: Added a new "Tools & Frameworks" section to `minimal` and `stats-heavy` templates, tailored for standard full-stack profiles.
- **Expanded Languages**: Increased the language count in charts from 6 to 10 for a more comprehensive skill overview.
- **Enhanced Featured Projects**: Upgraded "Featured Projects" section in ALL templates to use visual **Repo Pin Cards** instead of text lists.
- **Dracula Theme Standardization**: Switched all dynamic cards to the high-contrast `dracula` theme for robust visibility across light/dark GitHub modes.
- **Improved Bio Rendering**: Implemented robust sanitization to handle multi-line bios and prevent broken HTML tags.

## [1.0.0] - 2026-01-29

### Added

- Stable, versioned plugin API with runtime validation
- Versioned config schema with migration support
- Predictable plugin enable/disable resolution (CLI > config > default)
- Built-in example plugins: Projects, Stats, Social Links
- Plugin lifecycle enforcement (init → beforeRender → render → afterRender)
- Plugin isolation: errors in one plugin do not affect others
- Performance optimizations for large profiles (caching, lazy execution)
- Complete plugin development documentation and minimal working example
- Strict test coverage for plugin system and lifecycle

### Changed

- All plugin hooks now receive deep copies of data to prevent shared state mutation
- CLI and config precedence for plugin control is explicit and documented

### Breaking Changes

- **Plugin interface is now strictly validated at runtime**
- **Config schema is versioned; old configs are migrated automatically**
- **Plugins must not mutate shared state; hooks receive deep copies only**

### Migration Notes

- Update custom plugins to match the new interface and lifecycle
- Review config files for new plugin enable/disable structure

---

For earlier changes, see commit history.

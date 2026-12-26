# gh-profile

Generate a GitHub profile README from your public activity.

[![CI](https://github.com/Xclusive09/gh-profile/actions/workflows/ci.yml/badge.svg)](https://github.com/Xclusive09/gh-profile/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

gh-profile reads your repositories, languages and stats from the GitHub API and writes a Markdown file you can drop into your profile repository. There is also a [web app](https://gh-profile.onrender.com), which you can [host yourself](docs/deploy.md).

## Install

Requires Node.js 20.10 or newer.

```bash
npm install -g gh-profile-cli
```

Or run it without installing:

```bash
npx gh-profile-cli generate <username>
```

The package is called `gh-profile-cli`; the command is `gh-profile`. To work on the code, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Use

```bash
gh-profile generate <username>                      # writes ./README.md
gh-profile generate <username> -t stats-heavy -f    # pick a template, overwrite
gh-profile generate <username> --tools git,react    # skip the tools question
gh-profile preview <username> -t showcase           # print, write nothing
gh-profile templates                                # list templates
```

Built-in templates:

| Name          | What it shows                                                             |
| ------------- | ------------------------------------------------------------------------- |
| `minimal`     | Clean, elegant, and professional – focused on simplicity                  |
| `showcase`    | High-impact, premium showcase for professional developers                 |
| `stats-heavy` | A comprehensive, data-driven dashboard for the analytical developer       |
| `portfolio`   | Your photo, your links and a grid of selected work                        |
| `founder`     | What you are building, the traction it has, and how to reach you          |
| `maintainer`  | The open source projects you maintain, with their stars, forks and topics |
| `text-only`   | Plain Markdown with no images, so nothing can fail to load                |

| Flag                      | What it does                                                 |
| ------------------------- | ------------------------------------------------------------ |
| `-t, --template <name>`   | `minimal` (default), or any name from `gh-profile templates` |
| `--tools <list>`          | Tools and frameworks to show, comma-separated                |
| `--token <token>`         | GitHub token. Defaults to the `GITHUB_TOKEN` variable        |
| `-c, --config <path>`     | Config file. Defaults to `gh-profile.config.json`            |
| `--enable-plugin <name>`  | Turn a plugin on. Repeatable                                 |
| `--disable-plugin <name>` | Turn a plugin off. Repeatable                                |
| `-o, --output <path>`     | Output file (`generate` only)                                |
| `-f, --force`             | Overwrite an existing file (`generate` only)                 |
| `-l, --local`             | Download images into `assets/` (`generate` only)             |

Without a token, GitHub allows 60 requests per hour.

## Configure

Put a `gh-profile.config.json` in the folder you run the command from. Every field is optional, and flags override it.

```json
{
  "template": "showcase",
  "output": "./README.md",
  "tools": ["git", "react", "docker"],
  "github": {
    "includePrivate": false,
    "excludeRepos": ["old-project"],
    "pinnedRepos": ["my-best-work"]
  },
  "customize": {
    "showLanguages": true,
    "showStats": true,
    "showSocial": true
  },
  "plugins": {
    "socials": true
  },
  "templatesPath": "./templates",
  "pluginsPath": "./plugins"
}
```

`includePrivate` needs a token that belongs to the same user. It puts private repository names and star counts in the README, so check the result before publishing it.

## Extend

- [Custom templates](docs/templates.md)
- [Plugins](docs/plugins.md): `projects`, `stats` and `socials` are built in and off by default

## Privacy

gh-profile runs on your machine and has no telemetry. Your token is only sent to GitHub's API. The generated README loads images from shields.io, skillicons.dev, komarev.com and GitHub stats services; use `--local` to save copies instead.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [roadmap](RoadMap.md). Licensed under [MIT](LICENSE).

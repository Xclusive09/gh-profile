# Roadmap

**Goal:** make it easy for any developer to create and maintain a good GitHub profile README, from the command line or the browser.

## v1: CLI (done)

| Version | What it added                                                                       |
| ------- | ----------------------------------------------------------------------------------- |
| 0.1     | README generation from public repositories                                          |
| 0.2     | `showcase` and `stats-heavy` templates, config file                                 |
| 0.3     | Template registry, categories, custom templates                                     |
| 0.4     | Plugin system                                                                       |
| 1.0     | Stable plugin API                                                                   |
| 1.1     | Plugins, config and flags fixed end to end; library API for the web app to build on |

v1 now only gets bug fixes. New work goes into v2.

## v2: Web UI (in progress)

Someone who never opens a terminal can pick a template, enter a username, edit the result and take it to GitHub.

### Decisions

- **One codebase, one renderer.** The web app imports the `gh-profile` package from this repository, so the CLI and the web app give the same output. There is no separate `core` package: `src/index.ts` is the shared API.
- **One Next.js app.** `apps/web` serves the pages and `/api/generate`. There is no separate backend.
- **No accounts and no database.** Editor state stays in the browser.
- **Built-in templates and plugins only.** The server never runs user-supplied code.

### Already working

- [x] Shared library API that is safe for concurrent requests
- [x] `POST /api/generate` using live GitHub data
- [x] Template gallery, plugin toggles, Markdown editor, preview, download

### Milestone 1: One source of truth

- [ ] Load the template and plugin lists from `gh-profile`; remove the copies in `apps/web/lib/core.ts`
- [ ] Show a real preview of each template in the gallery, rendered from sample data
- [ ] Sanitize HTML in the preview the way GitHub does (it currently renders raw HTML)
- [ ] Return 404 for unknown users and 429 for rate limits (both are 502 today)
- [ ] Tests for `/api/generate`

**Done when** adding a template to `src/templates` makes it appear in the web app with no other change.

### Milestone 2: A complete editor

- [ ] Accept a profile URL as well as a username
- [ ] Tools input, and switches for languages, stats and social links
- [ ] Ask before regenerating over manual edits
- [ ] Clear loading, empty and error states
- [ ] Usable on a phone

**Done when** everything the CLI's flags can do, except local images and custom code, can be done in the browser.

### Milestone 3: Getting it onto GitHub

- [ ] Copy to clipboard
- [ ] Download as `README.md` (it is currently named after the user)
- [ ] Short guide to creating the `username/username` repository, with a link that opens GitHub's new-repository page

**Done when** a first-time user can get from the landing page to a live profile README without outside help.

### Milestone 4: Release

- [ ] Cache GitHub responses and limit requests per visitor; all visitors share one token's 5,000 requests per hour
- [ ] Keyboard and screen reader check against WCAG 2.1 AA
- [ ] End-to-end test: gallery, generate, edit, download
- [ ] Deploy, with a preview for each pull request
- [ ] Publish the CLI to npm. The name `gh-profile` belongs to another package, so it needs a scoped name

### Not in v2.0

Ideas for later: writing directly to the profile repository through GitHub sign-in, scheduled refreshes with GitHub Actions, a theme editor, community templates, organization profiles.

## Help out

Milestone 1 tasks are independent of each other and a good place to start. Open an issue to say what you're picking up; see [CONTRIBUTING.md](CONTRIBUTING.md) for setup.

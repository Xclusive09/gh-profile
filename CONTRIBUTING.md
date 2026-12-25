# Contributing

Thank you for your interest in contributing to gh-profile!

## How to Contribute

1. Fork the repository
2. Create a new branch (`git checkout -b feature/your-feature`)
3. Make your changes
4. Run tests (`pnpm test`)
5. Commit your changes (`git commit -m 'Add some feature'`)
6. Push to the branch (`git push origin feature/your-feature`)
7. Open a Pull Request

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/gh-profile.git
cd gh-profile

# Install dependencies
pnpm install

# Rebuild the CLI on every change
pnpm dev

# Run the web app at http://localhost:3000
cp apps/web/.env.local.example apps/web/.env.local   # optional: add a token
pnpm dev:web
```

## Where things are

| Path             | What's there                                |
| ---------------- | ------------------------------------------- |
| `src/index.ts`   | Library API used by the CLI and the web app |
| `src/core/`      | Data processing and the generate pipeline   |
| `src/github/`    | GitHub API client                           |
| `src/templates/` | Built-in templates                          |
| `src/plugins/`   | Plugin system and built-in plugins          |
| `src/cli/`       | Commands and flags                          |
| `apps/web/`      | Next.js web app (v2)                        |

## Before you open a pull request

CI runs these, so run them first:

```bash
pnpm format
pnpm lint
pnpm typecheck
pnpm test
pnpm build:web
pnpm test:e2e   # needs Google Chrome and the build above
```

Add tests for new behavior.

## Questions?

Feel free to open an issue if you have any questions.

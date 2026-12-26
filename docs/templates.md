# Custom templates

A template is a folder with two files:

```
templates/
└── my-template/
    ├── meta.json
    └── index.js
```

gh-profile looks in `./templates`, or in the folder set as `templatesPath` in the config. It runs the code it finds there, so only use templates you trust.

`meta.json`:

```json
{
  "id": "my-template",
  "name": "My Template",
  "description": "What it looks like",
  "category": "developer",
  "version": "1.0.0"
}
```

All of these fields are required. `category` is `developer`, `designer`, `founder` or `generic`.

`index.js` exports a function that takes the profile data and returns Markdown:

```js
export default function render({ profile, stats }) {
  const repos = stats.topRepos
    .slice(0, 3)
    .map((repo) => `- [${repo.name}](${repo.url})`);

  return [`# Hi, I'm ${profile.name}`, profile.bio ?? '', ...repos].join(
    '\n\n',
  );
}
```

Use `index.mjs` if the nearest `package.json` does not have `"type": "module"`. `index.ts` works on Node.js 22.18 and newer.

Try it:

```bash
gh-profile templates
gh-profile preview <username> -t my-template
```

## Data

- `profile`: `username`, `name`, `bio`, `location`, `company`, `blog`, `twitter`, `email`, `followers`, `following`, `publicRepos`, `createdAt`, `avatarUrl`, `profileUrl`, `socialAccounts` (each with `provider` and `url`)
- `repos`: every repository, with `name`, `url`, `description`, `language`, `stars`, `forks`, `topics`, `isFork`, `isArchived`, `createdAt`, `pushedAt` and more
- `stats`: `totalStars`, `totalForks`, `totalRepos`, `languages`, `topRepos` (pinned first, then most starred), `recentRepos`
- `tools`: icon ids from `--tools` or the config; may be missing
- `display`: `languages`, `stats` and `social`; `false` means the user wants that part hidden

`bio`, `location`, `company`, `blog`, `twitter`, `email`, `description` and `language` can be `null`. The full types are in [models.ts](../src/core/models.ts).

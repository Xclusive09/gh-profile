# Deploy the web app

## Vercel

1. Import the repository and set **Root Directory** to `apps/web`. The build command comes from `apps/web/vercel.json`.
2. Add a `GITHUB_TOKEN` environment variable for Production and Preview. A fine-grained token with read-only access to public repositories is enough. Don't give it access to private repositories.
3. Deploy. Vercel then builds a preview for every pull request.

## Render

1. In the Render dashboard, choose **New > Blueprint** and pick the repository and branch. The settings come from `render.yaml`.
2. Enter a `GITHUB_TOKEN` when asked. The same advice applies as for Vercel.
3. Apply the Blueprint. Render deploys again after every push to that branch.

On the free plan the app goes to sleep after 15 minutes without visitors. The next visit takes about a minute to load, and the cache starts empty.

## Anywhere else

```bash
pnpm install --frozen-lockfile
pnpm build:web
GITHUB_TOKEN=<token> pnpm --filter @gh-profile/web start
```

If the app is behind a proxy, the proxy must replace the `X-Forwarded-For` header instead of passing on what the visitor sent. The lookup limit relies on it.

## Limits

- GitHub allows 5,000 requests per hour with a token and 60 without. Looking up a profile takes 3 requests, plus 1 for every further 100 repositories.
- Profiles are cached for 10 minutes, so changes on GitHub can take that long to show up.
- Each visitor can look up 20 new profiles every 10 minutes.

The cache and the limits are kept in memory, separately for each running copy of the app. If the app grows to many copies, move them to a shared store such as Redis. The code is in `apps/web/lib/profiles.ts`.

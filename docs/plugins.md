# Plugins

A plugin adds to or changes the README after the template has rendered it.

## Turn plugins on and off

```bash
gh-profile generate <username> --enable-plugin socials
```

```json
{
  "plugins": {
    "socials": true,
    "stats": false
  }
}
```

Flags override the config. `projects`, `stats` and `socials` are built in and off by default, because the templates already have those sections. Your own plugins are on by default.

## Write a plugin

Set the folder in `gh-profile.config.json`:

```json
{
  "pluginsPath": "./plugins"
}
```

gh-profile runs the code in that folder, so only use plugins you trust. Each plugin is a `.js` or `.mjs` file, or a folder with an `index.js` or a `package.json` that has a `main` field.

`plugins/greeting.mjs`:

```js
export default {
  metadata: {
    id: 'greeting',
    name: 'Greeting',
    description: 'Adds a greeting',
    version: '1.0.0',
    author: 'Your Name',
  },
  render(content, data) {
    return `${content}\n## Hello from ${data.profile.name}!\n`;
  },
};
```

All metadata fields are required, plus at least one hook. Start an added section with a blank line, as above, or GitHub may treat it as part of the HTML before it.

## Hooks

Hooks run in this order and can be async:

| Hook                         | Use it to                                         |
| ---------------------------- | ------------------------------------------------- |
| `init(options)`              | Set up. If it throws, the plugin is turned off    |
| `beforeRender(context)`      | Change `context.data` before the template uses it |
| `render(content, data)`      | Return the README with your changes               |
| `afterRender(content, data)` | Make final changes once every plugin has rendered |

Each hook gets its own copy of the data, described in [Custom templates](templates.md#data). A plugin that throws is skipped with a warning, and the others still run.

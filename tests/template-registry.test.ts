import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadLocalPlugins } from '../src/plugins/loadPlugins.js';
import { TemplateRegistry } from '../src/templates/index.js';
import { minimalTemplate } from '../src/templates/minimal.js';

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'gh-profile-'));
});
afterEach(() => rm(dir, { recursive: true }));

async function write(path: string, content: string | object): Promise<void> {
  await mkdir(join(dir, path, '..'), { recursive: true });
  await writeFile(
    join(dir, path),
    typeof content === 'string' ? content : JSON.stringify(content),
  );
}

const meta = {
  id: 'mine',
  name: 'Mine',
  description: 'd',
  category: 'generic',
  version: '1.0.0',
};
const render = 'export default (data) => `# ${data.profile.name}`;';

describe('TemplateRegistry', () => {
  it('starts with the built-in templates', () => {
    const ids = new TemplateRegistry().listMetadata().map((t) => t.id);
    expect(ids).toEqual([
      'minimal',
      'showcase',
      'stats-heavy',
      'portfolio',
      'founder',
      'maintainer',
      'text-only',
    ]);
  });

  it('rejects duplicate ids', () => {
    expect(() => new TemplateRegistry().register(minimalTemplate)).toThrow(
      /already registered/,
    );
  });

  it('loads valid local templates and skips broken ones', async () => {
    await write('good/meta.json', meta);
    await write('good/index.mjs', render);
    await write('bad-category/meta.json', { ...meta, id: 'x', category: 'no' });
    await write('bad-category/index.mjs', render);
    await write('no-id/meta.json', { name: 'x' });
    await write('no-id/index.mjs', render);
    await write('no-index/meta.json', { ...meta, id: 'y' });
    await write('no-render/meta.json', { ...meta, id: 'z' });
    await write('no-render/index.mjs', 'export const a = 1;');

    const registry = new TemplateRegistry();
    await registry.loadLocalTemplates(dir);

    expect(registry.listMetadata()).toHaveLength(8);
    expect(registry.get('mine')?.metadata.source).toBe('local');
  });
});

describe('loadLocalPlugins', () => {
  it('loads files and folders and skips broken plugins', async () => {
    const plugin = (id: string) =>
      `export default { metadata: { id: '${id}', name: 'n', description: 'd', version: '1', author: 'a' }, render: (c) => c };`;
    await write('a.mjs', plugin('a'));
    await write('b/package.json', { type: 'module', main: 'main.js' });
    await write('b/main.js', plugin('b'));
    await write('broken.mjs', 'throw new Error("no");');
    await write('not-a-plugin.mjs', 'export default {};');
    await write('notes.txt', 'ignored');

    const plugins = await loadLocalPlugins(dir);
    expect(plugins.map((p) => p.metadata.id)).toEqual(['a', 'b']);
  });

  it('fails when the directory does not exist', async () => {
    await expect(loadLocalPlugins(join(dir, 'nope'))).rejects.toThrow(
      /not found/,
    );
  });
});

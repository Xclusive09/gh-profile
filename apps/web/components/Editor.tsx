'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ExportPanel } from '@/components/ExportPanel';
import { MarkdownEditor } from '@/components/MarkdownEditor';
import { ReadmePreview } from '@/components/ReadmePreview';
import { ReplaceDialog } from '@/components/ReplaceDialog';
import { TextField } from '@/components/TextField';
import { ToggleList } from '@/components/ToggleList';
import { Button, buttonVariants } from '@/components/ui/button';
import { useGenerateReadme } from '@/hooks/useGenerateReadme';
import { useEditorStorage } from '@/hooks/useLocalStorage';
import { cn } from '@/lib/utils';
import {
  findFormError,
  isUsername,
  parseList,
  parseUsername,
} from '@/lib/validators';
import type { ToggleOption } from '@/types';

const SECTIONS: ToggleOption[] = [
  {
    id: 'languages',
    name: 'Languages',
    description: 'Language icons and charts',
  },
  { id: 'stats', name: 'Stats', description: 'Stars, forks and activity' },
  {
    id: 'social',
    name: 'Social links',
    description: 'Location, website and accounts',
  },
];

type View = 'editor' | 'preview';

interface EditorProps {
  templates: { id: string; name: string }[];
  plugins: ToggleOption[];
}

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function Editor({ templates, plugins }: EditorProps) {
  const store = useEditorStorage();
  const { generate, isLoading, error } = useGenerateReadme();
  const [formError, setFormError] =
    useState<ReturnType<typeof findFormError>>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  // Small screens show one pane at a time.
  const [view, setView] = useState<View>('preview');
  const results = useRef<HTMLDivElement>(null);

  // Nothing chosen yet, or a stored choice that no longer exists.
  const template =
    templates.find((t) => t.id === store.selectedTemplate) ?? templates[0];
  const username = parseUsername(store.profile);
  const tools = parseList(store.tools);
  const pinnedRepos = parseList(store.pinnedRepos);
  const excludeRepos = parseList(store.excludeRepos);
  const isEdited =
    store.markdown.trim() !== '' && store.markdown !== store.generated;

  const run = async () => {
    setIsConfirming(false);
    const shown = (id: string) => !store.hidden.includes(id);
    const markdown = await generate({
      username,
      template: template.id,
      plugins: store.plugins,
      tools,
      pinnedRepos,
      excludeRepos,
      display: {
        languages: shown('languages'),
        stats: shown('stats'),
        social: shown('social'),
      },
    });
    if (markdown === null) return;

    store.setMarkdown(markdown);
    store.setGenerated(markdown);
    setView('preview');
    if (window.matchMedia('(max-width: 1023px)').matches) {
      results.current?.scrollIntoView({ block: 'start' });
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isLoading) return;
    const problem = findFormError({
      username,
      tools,
      pinnedRepos,
      excludeRepos,
    });
    setFormError(problem);
    if (problem) document.getElementById(problem.field)?.focus();
    else if (isEdited) setIsConfirming(true);
    else void run();
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <div className="container mx-auto px-4 py-6">
        <div className="mb-8">
          <Link
            href="/site"
            className={cn(buttonVariants({ variant: 'outline' }), 'mb-4')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" aria-hidden="true" />
            Change template
          </Link>
          <h1 className="text-3xl font-bold text-slate-50">
            Create your README
          </h1>
          <p className="text-slate-400">Template: {template.name}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 self-start bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-6">
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              <TextField
                id="username"
                label="GitHub username or profile URL"
                placeholder="octocat"
                value={store.profile}
                onChange={store.setProfile}
                error={
                  formError?.field === 'username'
                    ? formError.message
                    : undefined
                }
              />
              <TextField
                id="tools"
                label="Tools and frameworks"
                hint="Optional, separated by commas"
                placeholder="react, docker, figma"
                value={store.tools}
                onChange={store.setTools}
                error={
                  formError?.field === 'tools' ? formError.message : undefined
                }
              />
              <TextField
                id="pinnedRepos"
                label="Pinned repositories"
                hint="Optional, shown first in this order"
                placeholder="my-best-work, my-library"
                value={store.pinnedRepos}
                onChange={store.setPinnedRepos}
                error={
                  formError?.field === 'pinnedRepos'
                    ? formError.message
                    : undefined
                }
              />
              <TextField
                id="excludeRepos"
                label="Excluded repositories"
                hint="Optional, left out of the README and its totals"
                placeholder="old-project"
                value={store.excludeRepos}
                onChange={store.setExcludeRepos}
                error={
                  formError?.field === 'excludeRepos'
                    ? formError.message
                    : undefined
                }
              />
              <ToggleList
                title="Show"
                options={SECTIONS}
                isOn={(id) => !store.hidden.includes(id)}
                onToggle={(id) => store.setHidden(toggle(store.hidden, id))}
              />
              <ToggleList
                title="Extra sections"
                options={plugins}
                isOn={(id) => store.plugins.includes(id)}
                onToggle={(id) => store.setPlugins(toggle(store.plugins, id))}
              />
              {/* Not disabled while loading, so keyboard focus stays put. */}
              <Button
                type="submit"
                aria-disabled={isLoading}
                className={cn('w-full', isLoading && 'opacity-60')}
              >
                {isLoading ? 'Generating…' : 'Generate README'}
              </Button>
              {error && (
                <p
                  role="alert"
                  className="p-3 bg-red-950 border border-red-800 rounded text-red-300 text-sm"
                >
                  {error}
                </p>
              )}
            </form>

            {store.markdown && (
              <div className="pt-6 border-t border-slate-700">
                <ExportPanel
                  markdown={store.markdown}
                  username={isUsername(username) ? username : null}
                />
              </div>
            )}
          </div>

          <div ref={results} className="lg:col-span-3 min-w-0">
            <p role="status" className="sr-only">
              {isLoading
                ? 'Generating README'
                : store.markdown && 'README ready'}
            </p>

            <div className="flex gap-2 mb-4 lg:hidden">
              {(['preview', 'editor'] as const).map((name) => (
                <Button
                  key={name}
                  variant={view === name ? 'default' : 'secondary'}
                  aria-pressed={view === name}
                  onClick={() => setView(name)}
                  className="flex-1"
                >
                  {name === 'preview' ? 'Preview' : 'Edit'}
                </Button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 auto-rows-fr gap-6 h-[75vh] lg:h-[calc(100vh-200px)]">
              <Pane title="Editor" isActive={view === 'editor'}>
                <MarkdownEditor
                  value={store.markdown}
                  onChange={store.setMarkdown}
                  readOnly={isLoading}
                />
              </Pane>
              <Pane title="Preview" isActive={view === 'preview'}>
                {store.markdown ? (
                  <div
                    className={cn('h-full', isLoading && 'opacity-40')}
                    aria-busy={isLoading}
                  >
                    <ReadmePreview markdown={store.markdown} />
                  </div>
                ) : (
                  <p className="flex h-full items-center justify-center p-8 text-center text-slate-400">
                    {isLoading
                      ? 'Reading your GitHub profile…'
                      : 'Enter your GitHub username and choose “Generate README” to see it here.'}
                  </p>
                )}
              </Pane>
            </div>
          </div>
        </div>
      </div>

      <ReplaceDialog
        open={isConfirming}
        onConfirm={() => void run()}
        onCancel={() => setIsConfirming(false)}
      />
    </main>
  );
}

interface PaneProps {
  title: string;
  isActive: boolean;
  children: React.ReactNode;
}

function Pane({ title, isActive, children }: PaneProps) {
  return (
    <section
      aria-label={title}
      className={cn('flex-col min-h-0 lg:flex', isActive ? 'flex' : 'hidden')}
    >
      <h2 className="hidden lg:block text-lg font-semibold text-slate-50 mb-3">
        {title}
      </h2>
      <div className="flex-1 min-h-0 rounded-lg border border-slate-700 bg-slate-900/50 overflow-hidden">
        {children}
      </div>
    </section>
  );
}

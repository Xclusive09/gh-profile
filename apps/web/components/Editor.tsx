'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileInput } from '@/components/ProfileInput';
import { PluginToggles } from '@/components/PluginToggles';
import { MarkdownEditor } from '@/components/MarkdownEditor';
import { ReadmePreview } from '@/components/ReadmePreview';
import { DownloadButton } from '@/components/DownloadButton';
import { Button } from '@/components/ui/button';
import { useGenerateReadme } from '@/hooks/useGenerateReadme';
import { useEditorStorage } from '@/hooks/useLocalStorage';
import type { PluginOption } from '@/types';
import { ArrowLeft } from 'lucide-react';

interface EditorProps {
  templates: { id: string; name: string }[];
  plugins: PluginOption[];
}

export function Editor({ templates, plugins }: EditorProps) {
  const router = useRouter();
  const { generate, isLoading, error: generateError } = useGenerateReadme();
  const {
    selectedTemplate,
    enabledPlugins,
    setEnabledPlugins,
    markdown,
    setMarkdown,
  } = useEditorStorage();
  // Nothing chosen yet, or a stored choice that no longer exists.
  const template =
    templates.find((t) => t.id === selectedTemplate) ?? templates[0];
  const [username, setUsername] = useState('');

  const handleGenerate = async (inputUsername: string) => {
    setUsername(inputUsername);

    const result = await generate(inputUsername, template.id, enabledPlugins);
    if (result) {
      setMarkdown(result.markdown);
    }
  };

  const handleChangeTemplate = () => {
    router.push('/');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={handleChangeTemplate}
            variant="outline"
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Change Template
          </Button>
          <h1 className="text-3xl font-bold text-slate-50">
            Create Your README
          </h1>
          <p className="text-slate-400">Template: {template.name}</p>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-6">
              {/* Profile Input */}
              <div>
                <h2 className="text-lg font-semibold text-slate-50 mb-4">
                  Profile
                </h2>
                <ProfileInput onSubmit={handleGenerate} isLoading={isLoading} />
              </div>

              {/* Plugin Toggles */}
              <div className="pt-6 border-t border-slate-700">
                <PluginToggles
                  plugins={plugins}
                  enabledPlugins={enabledPlugins}
                  onChange={setEnabledPlugins}
                />
              </div>

              {/* Download Button */}
              {markdown && (
                <div className="pt-6 border-t border-slate-700">
                  <DownloadButton markdown={markdown} username={username} />
                </div>
              )}

              {/* Errors */}
              {generateError && (
                <div className="p-3 bg-red-900/20 border border-red-800 rounded text-red-400 text-sm">
                  {generateError}
                </div>
              )}
            </div>
          </div>

          {/* Editor & Preview */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 lg:grid-cols-2 auto-rows-fr gap-6 h-[calc(100vh-200px)]">
              {/* Markdown Editor */}
              <div className="flex flex-col min-h-0">
                <h2 className="text-lg font-semibold text-slate-50 mb-3">
                  Editor
                </h2>
                <div className="flex-1 min-h-0 rounded-lg border border-slate-700 overflow-hidden">
                  <MarkdownEditor value={markdown} onChange={setMarkdown} />
                </div>
              </div>

              {/* Live Preview */}
              <div className="flex flex-col min-h-0">
                <h2 className="text-lg font-semibold text-slate-50 mb-3">
                  Preview
                </h2>
                <div className="flex-1 min-h-0 rounded-lg border border-slate-700 bg-slate-900/50 overflow-hidden">
                  <ReadmePreview markdown={markdown} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

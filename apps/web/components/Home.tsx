'use client';

import { useRouter } from 'next/navigation';
import { TemplateGallery } from '@/components/TemplateGallery';
import { useEditorStorage } from '@/hooks/useLocalStorage';
import type { TemplateOption } from '@/types';

export function Home({ templates }: { templates: TemplateOption[] }) {
  const router = useRouter();
  const { setSelectedTemplate } = useEditorStorage();

  const handleSelectTemplate = (templateId: string) => {
    setSelectedTemplate(templateId);
    router.push('/editor');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      <div className="container mx-auto px-4 py-16">
        {/* Hero */}
        <div className="mb-20 text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-50 mb-4">
            GitHub Profile README Generator
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Create a stunning GitHub profile README with beautiful templates. No
            coding required.
          </p>
        </div>

        {/* Template Gallery */}
        <TemplateGallery
          templates={templates}
          onSelect={handleSelectTemplate}
        />
      </div>
    </main>
  );
}

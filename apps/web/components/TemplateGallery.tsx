'use client';

import { TemplateCard } from './TemplateCard';
import type { TemplateOption } from '@/types';

interface TemplateGalleryProps {
  templates: TemplateOption[];
  onSelect: (templateId: string) => void;
}

export function TemplateGallery({ templates, onSelect }: TemplateGalleryProps) {
  return (
    <div>
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-slate-50 mb-2">
          Choose a Template
        </h2>
        <p className="text-slate-400">
          Select your favorite template to get started
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

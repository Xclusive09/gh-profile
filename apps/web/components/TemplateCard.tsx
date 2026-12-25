'use client';

import { ReadmePreview } from '@/components/ReadmePreview';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';
import type { TemplateOption } from '@/types';

interface TemplateCardProps {
  template: TemplateOption;
  onSelect: (templateId: string) => void;
}

export function TemplateCard({ template, onSelect }: TemplateCardProps) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 p-6 hover:border-slate-500 transition-colors">
      <h3 className="text-xl font-bold text-slate-50 mb-2">{template.name}</h3>
      <p className="text-sm text-slate-400 mb-4">{template.description}</p>

      {/* A picture of the result: not focusable, not read out. */}
      <div
        inert
        aria-hidden="true"
        className="relative h-80 mb-4 overflow-hidden rounded border border-slate-700 bg-slate-950"
      >
        <div className="w-[200%] origin-top-left scale-50">
          <ReadmePreview markdown={template.preview} />
        </div>
      </div>

      <Button
        onClick={() => onSelect(template.id)}
        aria-label={`Use the ${template.name} template`}
        className="w-full"
        variant="default"
      >
        <Zap className="w-4 h-4 mr-2" aria-hidden="true" />
        Use this template
      </Button>
    </div>
  );
}

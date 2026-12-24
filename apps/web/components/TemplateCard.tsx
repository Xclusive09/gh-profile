'use client';

import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';
import type { Template } from '@/types';

interface TemplateCardProps {
  template: Template;
  onSelect: (templateId: string) => void;
}

export function TemplateCard({ template, onSelect }: TemplateCardProps) {
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 p-6 hover:border-slate-500 transition-colors">
      <h3 className="text-xl font-bold text-slate-50 mb-2">{template.name}</h3>
      <p className="text-sm text-slate-400 mb-4">{template.description}</p>

      <div className="mb-4">
        <p className="text-xs text-slate-500 uppercase tracking-wide mb-2">
          Features
        </p>
        <div className="flex flex-wrap gap-2">
          {template.features.map((feature) => (
            <span
              key={feature}
              className="inline-block px-2 py-1 text-xs bg-slate-800 text-slate-300 rounded"
            >
              {feature}
            </span>
          ))}
        </div>
      </div>

      <Button
        onClick={() => onSelect(template.id)}
        className="w-full"
        variant="default"
      >
        <Zap className="w-4 h-4 mr-2" />
        Use this template
      </Button>
    </div>
  );
}

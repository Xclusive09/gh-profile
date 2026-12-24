'use client';

import type { ChangeEvent } from 'react';

interface MarkdownEditorProps {
  value: string;
  onChange: (content: string) => void;
  readOnly?: boolean;
}

export function MarkdownEditor({
  value,
  onChange,
  readOnly = false,
}: MarkdownEditorProps) {
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  return (
    <textarea
      value={value}
      onChange={handleChange}
      readOnly={readOnly}
      className="w-full h-full p-4 rounded-lg bg-slate-900 border border-slate-700 text-slate-50 font-mono text-sm focus:outline-none focus:border-slate-500 resize-none"
      placeholder="Your markdown content will appear here..."
      spellCheck="false"
    />
  );
}

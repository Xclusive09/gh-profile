'use client';

interface MarkdownEditorProps {
  value: string;
  onChange: (content: string) => void;
  readOnly: boolean;
}

export function MarkdownEditor({
  value,
  onChange,
  readOnly,
}: MarkdownEditorProps) {
  return (
    <textarea
      aria-label="README Markdown"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      readOnly={readOnly}
      className="w-full h-full p-4 rounded-lg bg-slate-900 text-slate-50 placeholder-slate-400 font-mono text-base lg:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400 resize-none"
      placeholder="Your README will appear here. You can edit it."
      spellCheck={false}
    />
  );
}

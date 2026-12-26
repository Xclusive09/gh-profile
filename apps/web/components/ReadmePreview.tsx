'use client';

import { createElement, type ComponentProps } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';

/** Classes per element. Images stay inline so badges sit side by side. */
const STYLES = {
  h1: 'text-3xl font-bold text-slate-50 mt-6 mb-4',
  h2: 'text-2xl font-bold text-slate-200 mt-5 mb-3',
  h3: 'text-xl font-bold text-slate-300 mt-4 mb-2',
  p: 'text-slate-400 mb-4 leading-relaxed',
  a: 'text-blue-400 hover:text-blue-300 underline',
  img: 'inline max-w-full',
  code: 'bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono text-sm',
  pre: 'bg-slate-800 p-3 rounded mb-4 overflow-x-auto',
  ul: 'list-disc list-inside mb-4 text-slate-400',
  ol: 'list-decimal list-inside mb-4 text-slate-400',
  li: 'mb-2',
  blockquote: 'border-l-4 border-slate-600 pl-4 mb-4 text-slate-400 italic',
  table: 'inline-table border-collapse mb-4 text-slate-400',
  th: 'border border-slate-600 bg-slate-800 px-4 py-2 text-slate-300',
  td: 'border border-slate-600 px-4 py-2',
  hr: 'border-slate-700 my-6',
} as const;

const components: Components = Object.fromEntries(
  Object.entries(STYLES).map(([tag, className]) => [
    tag,
    ({ node: _node, ...props }: ComponentProps<'div'> & { node?: unknown }) =>
      createElement(tag, { ...props, className }),
  ]),
);

interface ReadmePreviewProps {
  markdown: string;
}

/**
 * README text can hold anything a GitHub profile does, so raw HTML is parsed
 * and then reduced to what GitHub allows. Sanitizing has to run last.
 */
export function ReadmePreview({ markdown }: ReadmePreviewProps) {
  return (
    <div
      // Focusable, so it can be scrolled with the keyboard.
      tabIndex={0}
      role="group"
      aria-label="Rendered README"
      className="h-full p-4 overflow-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={components}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}

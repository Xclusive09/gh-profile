'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

interface ReadmePreviewProps {
  markdown: string;
}

export function ReadmePreview({ markdown }: ReadmePreviewProps) {
  return (
    <div className="prose prose-invert max-w-none p-4 overflow-auto">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          h1: ({ ...props }) => (
            <h1
              className="text-3xl font-bold text-slate-50 mt-6 mb-4"
              {...props}
            />
          ),
          h2: ({ ...props }) => (
            <h2
              className="text-2xl font-bold text-slate-200 mt-5 mb-3"
              {...props}
            />
          ),
          h3: ({ ...props }) => (
            <h3
              className="text-xl font-bold text-slate-300 mt-4 mb-2"
              {...props}
            />
          ),
          p: ({ ...props }) => (
            <p className="text-slate-400 mb-4 leading-relaxed" {...props} />
          ),
          a: ({ ...props }) => (
            <a
              className="text-blue-400 hover:text-blue-300 underline"
              {...props}
            />
          ),
          code: ({ ...props }) => (
            <code
              className="bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono text-sm"
              {...props}
            />
          ),
          pre: ({ ...props }) => (
            <pre
              className="bg-slate-800 p-3 rounded mb-4 overflow-x-auto"
              {...props}
            />
          ),
          ul: ({ ...props }) => (
            <ul
              className="list-disc list-inside mb-4 text-slate-400"
              {...props}
            />
          ),
          ol: ({ ...props }) => (
            <ol
              className="list-decimal list-inside mb-4 text-slate-400"
              {...props}
            />
          ),
          li: ({ ...props }) => <li className="mb-2" {...props} />,
          blockquote: ({ ...props }) => (
            <blockquote
              className="border-l-4 border-slate-600 pl-4 mb-4 text-slate-400 italic"
              {...props}
            />
          ),
          table: ({ ...props }) => (
            <table className="border-collapse w-full mb-4" {...props} />
          ),
          th: ({ ...props }) => (
            <th
              className="border border-slate-600 bg-slate-800 px-4 py-2 text-left text-slate-300"
              {...props}
            />
          ),
          td: ({ ...props }) => (
            <td className="border border-slate-600 px-4 py-2" {...props} />
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}

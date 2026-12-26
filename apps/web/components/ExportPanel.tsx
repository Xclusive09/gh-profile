'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadMarkdown } from '@/lib/api';

interface ExportPanelProps {
  markdown: string;
  /** Null if the username field does not hold a valid name. */
  username: string | null;
}

const LINK =
  'text-blue-400 underline hover:text-blue-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400';

export function ExportPanel({ markdown, username }: ExportPanelProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>(
    'idle',
  );

  // "Copied" would be wrong once the text changes.
  useEffect(() => setCopyState('idle'), [markdown]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  const CopyIcon = copyState === 'copied' ? Check : Copy;
  return (
    <section aria-label="Use your README" className="space-y-3">
      <Button onClick={handleCopy} className="w-full">
        <CopyIcon className="w-4 h-4 mr-2" aria-hidden="true" />
        {copyState === 'copied' ? 'Copied' : 'Copy Markdown'}
      </Button>
      <p role="status" className="text-sm text-slate-300 empty:hidden">
        {copyState === 'failed' &&
          'Your browser blocked copying. Download the file instead.'}
        {copyState === 'copied' && (
          <span className="sr-only">README copied</span>
        )}
      </p>
      <Button
        onClick={() => downloadMarkdown(markdown, 'README.md')}
        variant="secondary"
        className="w-full"
      >
        <Download className="w-4 h-4 mr-2" aria-hidden="true" />
        Download README.md
      </Button>

      {username && (
        <details className="text-sm text-slate-300">
          <summary className="cursor-pointer py-2 font-medium">
            Put it on your GitHub profile
          </summary>
          <p className="mb-3">
            GitHub shows the README of a public repository that has the same
            name as you.
          </p>
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              <a
                href={`https://github.com/new?name=${username}&visibility=public`}
                target="_blank"
                rel="noreferrer"
                className={LINK}
              >
                Create the repository {username}/{username}
              </a>
              . Keep it public and turn on the option to add a README. Skip this
              step if you already have it.
            </li>
            <li>Copy your README with the button above.</li>
            <li>
              <a
                href={`https://github.com/${username}/${username}/edit/main/README.md`}
                target="_blank"
                rel="noreferrer"
                className={LINK}
              >
                Edit its README on GitHub
              </a>
              , replace everything with what you copied, and commit.
            </li>
            <li>
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noreferrer"
                className={LINK}
              >
                See your profile
              </a>
              .
            </li>
          </ol>
        </details>
      )}
    </section>
  );
}

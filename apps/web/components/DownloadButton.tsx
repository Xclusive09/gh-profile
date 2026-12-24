'use client';

import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { downloadMarkdown } from '@/lib/core';

interface DownloadButtonProps {
  markdown: string;
  username: string;
}

export function DownloadButton({ markdown, username }: DownloadButtonProps) {
  const handleDownload = () => {
    const filename = `${username || 'README'}.md`;
    downloadMarkdown(markdown, filename);
  };

  return (
    <Button onClick={handleDownload} variant="secondary" className="w-full">
      <Download className="w-4 h-4 mr-2" />
      Download README.md
    </Button>
  );
}

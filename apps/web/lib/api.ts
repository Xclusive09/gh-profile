import type { GenerateRequest, GenerateResponse } from '@/types';

/**
 * Call the /api/generate endpoint to generate a README
 */
export async function generateReadme(
  request: GenerateRequest,
): Promise<GenerateResponse> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to generate README');
  }

  return response.json();
}

/**
 * Download markdown as a file
 */
export function downloadMarkdown(markdown: string, filename: string): void {
  const element = document.createElement('a');
  const file = new Blob([markdown], { type: 'text/markdown' });
  element.href = URL.createObjectURL(file);
  element.download = filename;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
  URL.revokeObjectURL(element.href);
}

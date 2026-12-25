import type { GenerateRequest } from '@/lib/validators';
import type { GenerateResponse } from '@/types';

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

  // An error from in front of the app, such as a proxy, may not be JSON.
  const body: GenerateResponse | null = await response.json().catch(() => null);
  if (!response.ok || !body?.success) {
    throw new Error(body?.error ?? 'Something went wrong. Please try again.');
  }
  return body;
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

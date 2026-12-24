/**
 * Wrappers around @gh-profile/core functionality
 */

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

/**
 * Get list of available templates from core
 * This should be expanded when we integrate @gh-profile/core properly
 */
export const TEMPLATES = [
  {
    id: 'showcase',
    name: 'Showcase',
    description: 'Futuristic cyberpunk hero section with stats tables',
    features: ['hero banner', 'skills', 'stats table', 'projects table'],
  },
  {
    id: 'stats-heavy',
    name: 'Stats Heavy',
    description: 'Data-driven template focused on metrics and analytics',
    features: ['statistics', 'language breakdown', 'top repositories'],
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Clean and simple profile template',
    features: ['bio', 'links', 'recent repositories'],
  },
];

/**
 * Get available plugins from core
 * This should be expanded when we integrate @gh-profile/core properly
 */
export const PLUGINS = [
  { id: 'stats', name: 'Statistics', description: 'Show GitHub statistics' },
  { id: 'projects', name: 'Projects', description: 'Display top repositories' },
  { id: 'socials', name: 'Socials', description: 'Show social media links' },
];

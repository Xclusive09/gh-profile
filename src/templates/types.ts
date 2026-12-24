import type { NormalizedData } from '../core/models.js';

/**
 * Valid template categories
 */
export const TEMPLATE_CATEGORIES = [
  'developer',
  'designer',
  'founder',
  'generic',
] as const;
export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

/**
 * Metadata that describes a template
 */
export interface TemplateMetadata {
  /** Unique identifier for the template */
  id: string;
  /** Human-readable name */
  name: string;
  /** Description of the template's purpose */
  description: string;
  /** Template category */
  category: TemplateCategory;
  /** Version of the template */
  version: string;
  /** Author of the template */
  author?: string;
  /** Source of the template (built-in or local) */
  source?: 'built-in' | 'local';
  /** Path to the template if it's local */
  path?: string;
}

/**
 * A template function that generates markdown from GitHub data
 */
export type TemplateFunction = (data: NormalizedData) => string;

/**
 * A complete template with metadata and render function
 */
export interface Template {
  metadata: TemplateMetadata;
  render: TemplateFunction;
}

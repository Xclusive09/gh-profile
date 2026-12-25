/**
 * Web UI type definitions
 */

/** What the gallery shows. */
export interface TemplateOption {
  id: string;
  name: string;
  description: string;
  /** The template rendered from sample data. */
  preview: string;
}

/** What the plugin switches show. */
export interface PluginOption {
  id: string;
  name: string;
  description: string;
}

export interface GenerateRequest {
  username: string;
  template: string;
  plugins: string[];
}

export interface GenerateResponse {
  success: boolean;
  markdown: string;
  metadata: {
    username: string;
    template: string;
    generatedAt: string;
  };
  error?: string;
}

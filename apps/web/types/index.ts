/**
 * Web UI type definitions
 */

export interface Template {
  id: string;
  name: string;
  description: string;
  preview?: string;
  features: string[];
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

export interface EditorState {
  selectedTemplate: string | null;
  username: string;
  enabledPlugins: string[];
  markdown: string;
  isLoading: boolean;
  error: string | null;
}

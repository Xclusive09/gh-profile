/** What the gallery shows. */
export interface TemplateOption {
  id: string;
  name: string;
  description: string;
  /** The template rendered from sample data. */
  preview: string;
}

/** An on/off choice in the editor. */
export interface ToggleOption {
  id: string;
  name: string;
  description: string;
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

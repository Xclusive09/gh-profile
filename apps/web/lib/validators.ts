import { z } from 'zod';

/** Accepts `octocat`, `@octocat` or a github.com profile URL. */
export function parseUsername(input: string): string {
  const value = input.trim();
  const url = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)/i.exec(value);
  return url ? url[1] : value.replace(/^@/, '');
}

/** Splits a comma-separated list, dropping empty items. */
export function parseTools(input: string): string[] {
  return input
    .split(',')
    .map((tool) => tool.trim())
    .filter(Boolean);
}

export const UsernameSchema = z
  .string()
  .min(1, 'Enter a GitHub username or profile URL')
  .max(39, 'GitHub usernames have at most 39 characters')
  .regex(/^[a-z\d][a-z\d-]*$/i, 'That is not a valid GitHub username');

const ToolsSchema = z
  .array(z.string().max(40, 'Tool names can have at most 40 characters'))
  .max(30, 'Enter at most 30 tools');

export const GenerateSchema = z.object({
  username: UsernameSchema,
  template: z.string().min(1, 'Template is required'),
  plugins: z.array(z.string()).max(20).default([]),
  tools: ToolsSchema.default([]),
  display: z
    .object({
      languages: z.boolean(),
      stats: z.boolean(),
      social: z.boolean(),
    })
    .partial()
    .default({}),
});

/** The request body of POST /api/generate. */
export type GenerateRequest = z.input<typeof GenerateSchema>;

/** The first problem with the form, or null if it can be submitted. */
export function findFormError(
  username: string,
  tools: string[],
): { field: 'username' | 'tools'; message: string } | null {
  const user = UsernameSchema.safeParse(username);
  if (!user.success) {
    return { field: 'username', message: user.error.errors[0].message };
  }
  const list = ToolsSchema.safeParse(tools);
  if (!list.success) {
    return { field: 'tools', message: list.error.errors[0].message };
  }
  return null;
}

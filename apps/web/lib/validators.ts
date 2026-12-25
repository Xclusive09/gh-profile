import { z } from 'zod';

/** Accepts `octocat`, `@octocat` or a github.com profile URL. */
export function parseUsername(input: string): string {
  const value = input.trim();
  const url = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)/i.exec(value);
  return url ? url[1] : value.replace(/^@/, '');
}

/** Splits a comma-separated list, dropping empty items. */
export function parseList(input: string): string[] {
  return input
    .split(',')
    .map((item) => item.trim())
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

const RepoSchema = z
  .string()
  .max(100, 'Repository names can have at most 100 characters')
  .regex(/^[\w.-]+$/, 'Enter repository names only, such as my-project');

const PinnedReposSchema = z
  .array(RepoSchema)
  .max(20, 'Enter at most 20 pinned repositories');

const ExcludeReposSchema = z
  .array(RepoSchema)
  .max(50, 'Enter at most 50 excluded repositories');

export const GenerateSchema = z.object({
  username: UsernameSchema,
  template: z.string().min(1, 'Template is required'),
  plugins: z.array(z.string()).max(20).default([]),
  tools: ToolsSchema.default([]),
  pinnedRepos: PinnedReposSchema.default([]),
  excludeRepos: ExcludeReposSchema.default([]),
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

const FormSchema = z.object({
  username: UsernameSchema,
  tools: ToolsSchema,
  pinnedRepos: PinnedReposSchema,
  excludeRepos: ExcludeReposSchema,
});

type FormValues = z.input<typeof FormSchema>;

/** The first problem with the form, or null if it can be submitted. */
export function findFormError(
  values: FormValues,
): { field: keyof FormValues; message: string } | null {
  for (const field of Object.keys(FormSchema.shape) as (keyof FormValues)[]) {
    const result = FormSchema.shape[field].safeParse(values[field]);
    if (!result.success) {
      return { field, message: result.error.issues[0].message };
    }
  }
  return null;
}

export function isUsername(username: string): boolean {
  return UsernameSchema.safeParse(username).success;
}

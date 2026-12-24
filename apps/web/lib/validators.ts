/**
 * Validators for form inputs
 */

import { z } from 'zod';

export const UsernameSchema = z
  .string()
  .min(1, 'GitHub username is required')
  .max(39, 'Username cannot exceed 39 characters')
  .regex(
    /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i,
    'Invalid GitHub username format',
  );

export const GenerateSchema = z.object({
  username: UsernameSchema,
  template: z.string().min(1, 'Template is required'),
  plugins: z.array(z.string()).default([]),
});

export type GenerateFormInput = z.infer<typeof GenerateSchema>;

export function validateUsername(username: string): {
  valid: boolean;
  error?: string;
} {
  try {
    UsernameSchema.parse(username);
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, error: error.errors[0]?.message };
    }
    return { valid: false, error: 'Invalid username' };
  }
}

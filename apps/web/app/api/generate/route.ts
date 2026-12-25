import { NextRequest, NextResponse } from 'next/server';
import { ExitCode, generateReadme, GhProfileError } from 'gh-profile';
import { GenerateSchema } from '@/lib/validators';
import type { GenerateResponse } from '@/types';

export const runtime = 'nodejs';

function failure(error: string, status: number) {
  return NextResponse.json<GenerateResponse>(
    {
      success: false,
      markdown: '',
      metadata: { username: '', template: '', generatedAt: '' },
      error,
    },
    { status },
  );
}

/** POST /api/generate: render a README with the same code the CLI uses. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const input = GenerateSchema.safeParse(body);
  if (!input.success) {
    return failure(input.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const { username, template, plugins } = input.data;
  try {
    const result = await generateReadme(username, {
      template,
      plugins: Object.fromEntries(plugins.map((id) => [id, true])),
      token: process.env.GITHUB_TOKEN,
    });
    return NextResponse.json<GenerateResponse>({
      success: true,
      markdown: result.markdown,
      metadata: {
        username,
        template: result.template,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    if (error instanceof GhProfileError) {
      const status =
        error.status ?? (error.code === ExitCode.ValidationError ? 400 : 502);
      return failure(error.message, status);
    }
    console.error('Generate error:', error);
    return failure('Failed to generate README', 500);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import {
  assertTemplate,
  ExitCode,
  GhProfileError,
  renderReadme,
} from 'gh-profile';
import { getProfile } from '@/lib/profiles';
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

/**
 * The client's address. Next.js fills this header in when there is no proxy,
 * and hosts such as Vercel overwrite what the client sent. Behind any other
 * proxy, make sure it does the same, or visitors can dodge the limit.
 */
function visitorOf(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  return forwarded?.split(',')[0].trim() || 'unknown';
}

/** POST /api/generate: render a README with the same code the CLI uses. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const input = GenerateSchema.safeParse(body);
  if (!input.success) {
    return failure(input.error.errors[0]?.message ?? 'Invalid request', 400);
  }

  const { username, template, plugins, tools, display } = input.data;
  try {
    assertTemplate(template);
    const profile = await getProfile(username, visitorOf(request));
    const result = await renderReadme(profile, {
      template,
      plugins: Object.fromEntries(plugins.map((id) => [id, true])),
      tools,
      display,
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

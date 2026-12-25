import { NextRequest, NextResponse } from 'next/server';
import {
  assertTemplate,
  ExitCode,
  GhProfileError,
  renderReadme,
} from 'gh-profile';
import { getProfile } from '@/lib/profiles';
import { readText } from '@/lib/read-text';
import { GenerateSchema } from '@/lib/validators';
import type { GenerateResponse } from '@/types';

export const runtime = 'nodejs';

/** A full request from the editor is well under this. */
const MAX_BODY_BYTES = 16 * 1024;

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
 * The client's address. Next.js fills in X-Forwarded-For when there is no
 * proxy, and Vercel overwrites what the client sent. Render only appends to
 * it, so there use the header set by Cloudflare, which fronts Render. Behind
 * any other proxy, make sure it replaces X-Forwarded-For, or visitors can
 * dodge the limit.
 */
function visitorOf(request: NextRequest): string {
  const address = process.env.RENDER
    ? request.headers.get('cf-connecting-ip')
    : request.headers.get('x-forwarded-for')?.split(',')[0];
  return address?.trim() || 'unknown';
}

/** POST /api/generate: render a README with the same code the CLI uses. */
export async function POST(request: NextRequest) {
  const text = await readText(request, MAX_BODY_BYTES);
  if (text === null) return failure('Request is too large', 413);

  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    // Left as null, which the schema rejects.
  }
  const input = GenerateSchema.safeParse(body);
  if (!input.success) {
    return failure(input.error.issues[0]?.message ?? 'Invalid request', 400);
  }

  const { username, template, plugins, tools, display } = input.data;
  const { pinnedRepos, excludeRepos } = input.data;
  try {
    assertTemplate(template);
    const profile = await getProfile(username, visitorOf(request));
    const result = await renderReadme(profile, {
      template,
      plugins: Object.fromEntries(plugins.map((id) => [id, true])),
      tools,
      display,
      pinnedRepos,
      excludeRepos,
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

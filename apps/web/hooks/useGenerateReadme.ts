'use client';

import { useCallback, useState } from 'react';
import { generateReadme } from '@/lib/api';
import type { GenerateRequest } from '@/lib/validators';

/** Generates a README, tracking progress and the last error. */
export function useGenerateReadme() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(
    async (request: GenerateRequest): Promise<string | null> => {
      setIsLoading(true);
      setError(null);
      try {
        return (await generateReadme(request)).markdown;
      } catch (err) {
        // fetch rejects with a TypeError when the server can't be reached.
        setError(
          err instanceof Error && !(err instanceof TypeError)
            ? err.message
            : 'Could not reach the server. Check your connection and try again.',
        );
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return { generate, isLoading, error };
}

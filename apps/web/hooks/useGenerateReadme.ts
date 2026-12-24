'use client';

import { useState, useCallback } from 'react';
import type { GenerateResponse } from '@/types';
import { generateReadme } from '@/lib/core';

export function useGenerateReadme() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(
    async (
      username: string,
      template: string,
      plugins: string[],
    ): Promise<GenerateResponse | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await generateReadme({
          username,
          template,
          plugins,
        });

        if (!response.success) {
          setError(response.error || 'Failed to generate README');
          return null;
        }

        return response;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to generate README';
        setError(message);
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return { generate, isLoading, error };
}

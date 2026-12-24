'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { ChangeEvent } from 'react';

interface ProfileInputProps {
  onSubmit: (username: string) => Promise<void>;
  isLoading?: boolean;
}

export function ProfileInput({
  onSubmit,
  isLoading = false,
}: ProfileInputProps) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      setError('Please enter a GitHub username');
      return;
    }

    try {
      await onSubmit(username);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate README',
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="username"
          className="block text-sm font-medium text-slate-300 mb-2"
        >
          GitHub Username
        </label>
        <input
          id="username"
          type="text"
          placeholder="octocat"
          value={username}
          onChange={handleChange}
          className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-50 placeholder-slate-500 focus:outline-none focus:border-slate-500"
          disabled={isLoading}
        />
        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      </div>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? 'Generating...' : 'Generate README'}
      </Button>
    </form>
  );
}

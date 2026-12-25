'use client';

import { useState, useEffect } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      console.error('Error reading from localStorage:', error);
    }
  }, [key]);

  // Save to localStorage
  const setValue = (value: T) => {
    try {
      setStoredValue(value);
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  };

  return [storedValue, setValue];
}

/** Editor state that survives a reload. It never leaves the browser. */
export function useEditorStorage() {
  const [selectedTemplate, setSelectedTemplate] = useLocalStorage(
    'gh-profile:template',
    '',
  );
  const [profile, setProfile] = useLocalStorage('gh-profile:profile', '');
  const [tools, setTools] = useLocalStorage('gh-profile:tools', '');
  const [pinnedRepos, setPinnedRepos] = useLocalStorage(
    'gh-profile:pinned-repos',
    '',
  );
  const [excludeRepos, setExcludeRepos] = useLocalStorage(
    'gh-profile:exclude-repos',
    '',
  );
  const [plugins, setPlugins] = useLocalStorage<string[]>(
    'gh-profile:plugins',
    [],
  );
  const [hidden, setHidden] = useLocalStorage<string[]>(
    'gh-profile:hidden',
    [],
  );
  const [markdown, setMarkdown] = useLocalStorage('gh-profile:markdown', '');
  // The last generated text; the README was edited if it differs from this.
  const [generated, setGenerated] = useLocalStorage('gh-profile:generated', '');

  return {
    selectedTemplate,
    setSelectedTemplate,
    profile,
    setProfile,
    tools,
    setTools,
    pinnedRepos,
    setPinnedRepos,
    excludeRepos,
    setExcludeRepos,
    plugins,
    setPlugins,
    hidden,
    setHidden,
    markdown,
    setMarkdown,
    generated,
    setGenerated,
  };
}

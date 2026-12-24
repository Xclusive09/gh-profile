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

export function useEditorStorage() {
  const [selectedTemplate, setSelectedTemplate] = useLocalStorage(
    'gh-profile:template',
    'showcase',
  );
  const [enabledPlugins, setEnabledPlugins] = useLocalStorage<string[]>(
    'gh-profile:plugins',
    ['stats', 'projects'],
  );
  const [markdown, setMarkdown] = useLocalStorage('gh-profile:markdown', '');

  return {
    selectedTemplate,
    setSelectedTemplate,
    enabledPlugins,
    setEnabledPlugins,
    markdown,
    setMarkdown,
  };
}

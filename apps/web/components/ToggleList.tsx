'use client';

import type { ToggleOption } from '@/types';

interface ToggleListProps {
  title: string;
  options: ToggleOption[];
  isOn: (id: string) => boolean;
  onToggle: (id: string) => void;
}

export function ToggleList({
  title,
  options,
  isOn,
  onToggle,
}: ToggleListProps) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-slate-300 mb-3">
        {title}
      </legend>
      <div className="space-y-3">
        {options.map((option) => (
          <label
            key={option.id}
            className="flex items-start gap-3 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={isOn(option.id)}
              onChange={() => onToggle(option.id)}
              className="mt-1 h-4 w-4 shrink-0 accent-blue-500"
            />
            <span>
              <span className="block text-sm font-medium text-slate-300">
                {option.name}
              </span>
              <span className="block text-xs text-slate-400">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

'use client';

import type { PluginOption } from '@/types';

interface PluginTogglesProps {
  plugins: PluginOption[];
  enabledPlugins: string[];
  onChange: (plugins: string[]) => void;
}

export function PluginToggles({
  plugins,
  enabledPlugins,
  onChange,
}: PluginTogglesProps) {
  const handleToggle = (pluginId: string) => {
    if (enabledPlugins.includes(pluginId)) {
      onChange(enabledPlugins.filter((id) => id !== pluginId));
    } else {
      onChange([...enabledPlugins, pluginId]);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-300">Plugins</h3>
      {plugins.map((plugin) => (
        <label
          key={plugin.id}
          className="flex items-center space-x-3 cursor-pointer"
        >
          <input
            type="checkbox"
            checked={enabledPlugins.includes(plugin.id)}
            onChange={() => handleToggle(plugin.id)}
            className="rounded border-slate-600 bg-slate-800"
          />
          <div>
            <div className="text-sm font-medium text-slate-300">
              {plugin.name}
            </div>
            <div className="text-xs text-slate-500">{plugin.description}</div>
          </div>
        </label>
      ))}
    </div>
  );
}

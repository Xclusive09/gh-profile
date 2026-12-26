'use client';

interface TextFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}

export function TextField({
  id,
  label,
  hint,
  error,
  placeholder,
  value,
  onChange,
}: TextFieldProps) {
  const noteId = `${id}-note`;
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-slate-300 mb-2"
      >
        {label}
      </label>
      <input
        id={id}
        type="text"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? noteId : undefined}
        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-50 placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      />
      {(error || hint) && (
        <p
          id={noteId}
          className={`mt-2 text-sm ${error ? 'text-red-400' : 'text-slate-400'}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

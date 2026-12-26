'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';

interface ReplaceDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks before generating over text the user has changed. */
export function ReplaceDialog({
  open,
  onConfirm,
  onCancel,
}: ReplaceDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      // Escape closes the dialog without going through a button.
      onCancel={onCancel}
      aria-labelledby="replace-title"
      className="m-auto max-w-md rounded-lg border border-slate-600 bg-slate-900 p-6 text-slate-300 backdrop:bg-black/60"
    >
      <h2
        id="replace-title"
        className="text-lg font-semibold text-slate-50 mb-2"
      >
        Replace your edits?
      </h2>
      <p className="mb-6">
        You have changed this README. Generating it again will replace your
        changes.
      </p>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>
          Keep my edits
        </Button>
        <Button onClick={onConfirm}>Replace</Button>
      </div>
    </dialog>
  );
}

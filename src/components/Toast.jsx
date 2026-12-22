import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export default function Toast() {
  const { toast } = useStudio();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-[12px] font-medium shadow-lg">
      <CheckCircle2 className="w-4 h-4 text-[var(--accent-success)] shrink-0" />
      <span>{toast.message}</span>
    </div>
  );
}

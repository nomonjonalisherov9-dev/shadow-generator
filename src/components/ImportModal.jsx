import React, { useState } from 'react';
import { X, FileCode2 } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { parseCssShadowImport } from '../utils/shadowMath';

export default function ImportModal() {
  const {
    t,
    importModalOpen,
    setImportModalOpen,
    setActiveMode,
    setShadowState,
    incrementStat,
    showToast,
  } = useStudio();

  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  if (!importModalOpen) return null;

  const handleImport = (e) => {
    e.preventDefault();
    const parsed = parseCssShadowImport(input);
    if (!parsed) {
      setError(t.importError);
      return;
    }

    setError('');
    if (parsed.mode === 'box') {
      setActiveMode('box');
      setShadowState((prev) => ({
        ...prev,
        boxEngine: 'manual',
        manualLayers: parsed.layers,
      }));
    } else if (parsed.mode === 'text') {
      setActiveMode('text');
      setShadowState((prev) => ({
        ...prev,
        textConfig: { ...prev.textConfig, layers: parsed.layers },
      }));
    } else if (parsed.mode === 'drop') {
      setActiveMode('drop');
      setShadowState((prev) => ({
        ...prev,
        dropConfig: { ...prev.dropConfig, layers: parsed.layers },
      }));
    }

    incrementStat('imports');
    showToast(t.toastImported);
    setInput('');
    setImportModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4 text-[var(--accent-text)]" />
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">{t.importTitle}</h2>
          </div>
          <button
            type="button"
            onClick={() => setImportModalOpen(false)}
            className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleImport} className="p-5 space-y-3.5">
          <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{t.importDesc}</p>
          <textarea
            rows={5}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (error) setError('');
            }}
            placeholder={t.importPlaceholder}
            className="w-full font-mono-num text-[12px] p-3 rounded-lg bg-[var(--bg-well)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
          />

          {error && <p className="text-[12px] text-[var(--accent-danger)]">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setImportModalOpen(false)}
              className="px-3.5 py-2 rounded-lg text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-[12px] font-semibold btn-accent"
            >
              {t.importApply}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

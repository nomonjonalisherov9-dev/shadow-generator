import React, { useState, useMemo } from 'react';
import { Copy, Check, Download, BookmarkPlus } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { generateCodeOutput } from '../utils/shadowMath';

const FORMAT_TABS = ['css', 'tailwind', 'variable', 'react'];

export default function CodeExportPanel() {
  const {
    t,
    activeMode,
    exportFormat,
    setExportFormat,
    activeBoxLayers,
    shadowState,
    stageBg,
    objectColor,
    savedShadows,
    setSavedShadows,
    incrementStat,
    showToast,
  } = useStudio();

  const [multiline, setMultiline] = useState(true);
  const [includeHover, setIncludeHover] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');

  const code = useMemo(
    () =>
      generateCodeOutput({
        mode: activeMode,
        format: exportFormat,
        multiline,
        includeHover,
        boxLayers: activeBoxLayers,
        neuConfig: shadowState.neuConfig,
        textLayers: shadowState.textConfig.layers,
        dropLayers: shadowState.dropConfig.layers,
      }),
    [
      activeMode,
      exportFormat,
      multiline,
      includeHover,
      activeBoxLayers,
      shadowState.neuConfig,
      shadowState.textConfig.layers,
      shadowState.dropConfig.layers,
    ]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      incrementStat('copies');
      showToast(t.toastCopied);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const area = document.createElement('textarea');
      area.value = code;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopied(true);
      incrementStat('copies');
      showToast(t.toastCopied);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadCss = () => {
    const cssContent = generateCodeOutput({
      mode: activeMode,
      format: 'css',
      multiline: true,
      includeHover,
      boxLayers: activeBoxLayers,
      neuConfig: shadowState.neuConfig,
      textLayers: shadowState.textConfig.layers,
      dropLayers: shadowState.dropConfig.layers,
    });
    const blob = new Blob([cssContent], { type: 'text/css;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shadowcraft-${activeMode}.css`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t.toastDownloaded);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = saveName.trim();
    if (!trimmed) return;

    const newItem = {
      id: `saved-${Date.now()}`,
      name: trimmed,
      mode: activeMode,
      stageBg,
      cardColor: objectColor,
      layers:
        activeMode === 'box'
          ? activeBoxLayers.map((l) => ({ ...l }))
          : activeMode === 'text'
          ? shadowState.textConfig.layers.map((l) => ({ ...l }))
          : activeMode === 'drop'
          ? shadowState.dropConfig.layers.map((l) => ({ ...l }))
          : [],
      neuConfig: activeMode === 'neumorphism' ? { ...shadowState.neuConfig } : null,
      code,
      createdAt: Date.now(),
    };

    setSavedShadows([newItem, ...savedShadows]);
    setSaveName('');
    setSaveOpen(false);
    showToast(t.toastSaved);
  };

  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] surface-transition overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-well)] border border-[var(--border-subtle)] overflow-x-auto">
          {FORMAT_TABS.map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setExportFormat(fmt)}
              className={`px-2.5 py-1 rounded-md text-[12px] font-medium whitespace-nowrap transition-colors ${
                exportFormat === fmt
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              {t.formats[fmt]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          {activeMode === 'box' && exportFormat === 'css' && (
            <label className="flex items-center gap-1.5 text-[var(--text-secondary)] select-none">
              <input
                type="checkbox"
                checked={includeHover}
                onChange={(e) => setIncludeHover(e.target.checked)}
                className="accent-[var(--accent-primary)] w-3.5 h-3.5"
              />
              <span>{t.hoverSnippet}</span>
            </label>
          )}

          <div className="flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-well)] p-0.5">
            <button
              type="button"
              onClick={() => setMultiline(true)}
              className={`px-2 py-0.5 rounded text-[11px] ${
                multiline
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {t.multiline}
            </button>
            <button
              type="button"
              onClick={() => setMultiline(false)}
              className={`px-2 py-0.5 rounded text-[11px] ${
                !multiline
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              {t.minified}
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <pre className="font-mono-num text-[12px] leading-relaxed p-3.5 rounded-lg bg-[var(--bg-well)] border border-[var(--border-subtle)] text-[var(--text-primary)] overflow-x-auto studio-scroll max-h-48 whitespace-pre-wrap break-all">
          <code>{code}</code>
        </pre>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-semibold btn-accent"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t.copied : t.copyCode}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCss}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.downloadCss}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSaveOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>{t.saveShadow}</span>
          </button>
        </div>

        {saveOpen && (
          <form
            onSubmit={handleSave}
            className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]"
          >
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder={t.saveNamePlaceholder}
              autoFocus
              className="flex-1 min-w-[180px] px-3 py-1.5 rounded-md text-[12px] bg-[var(--bg-well)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-md text-[12px] font-medium btn-accent"
            >
              {t.saveBtn}
            </button>
            <button
              type="button"
              onClick={() => setSaveOpen(false)}
              className="px-2.5 py-1.5 rounded-md text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {t.cancelBtn}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

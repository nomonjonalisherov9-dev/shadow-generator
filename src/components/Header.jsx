import React from 'react';
import { Undo2, Redo2, FileCode2, Sun, Moon, Layers, Disc, Type, Sparkles } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

const MODE_ITEMS = [
  { id: 'box', icon: Layers },
  { id: 'neumorphism', icon: Disc },
  { id: 'text', icon: Type },
  { id: 'drop', icon: Sparkles },
];

export default function Header() {
  const {
    lang,
    setLang,
    t,
    themeMode,
    setThemeMode,
    activeMode,
    setActiveMode,
    undo,
    redo,
    canUndo,
    canRedo,
    setImportModalOpen,
  } = useStudio();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] surface-transition">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-5 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <img
            src="/saviconn.svg"
            alt="ShadowCraft"
            className="w-8 h-8 rounded-lg shrink-0"
          />
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-[15px] tracking-tight text-[var(--text-primary)]">
              ShadowCraft
            </span>
            <span className="hidden sm:inline-block text-[11px] font-medium px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              {t.brandSubtitle}
            </span>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-well)] border border-[var(--border-subtle)]">
          {MODE_ITEMS.map(({ id, icon: Icon }) => {
            const active = activeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveMode(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.modes[id]}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-0.5">
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              title={t.undo}
              aria-label={t.undo}
              className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              title={t.redo}
              aria-label={t.redo}
              className="p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-35 disabled:pointer-events-none transition-colors"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors"
          >
            <FileCode2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span className="hidden sm:inline">{t.importCss}</span>
          </button>

          <div className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-0.5 text-[11px] font-medium">
            {['uz', 'en', 'ru'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2 py-1 rounded-md uppercase transition-colors ${
                  lang === code
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setThemeMode(themeMode === 'dark' ? 'light' : 'dark')}
            title={themeMode === 'dark' ? t.themeLight : t.themeDark}
            aria-label={themeMode === 'dark' ? t.themeLight : t.themeDark}
            className="p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-well)] overflow-x-auto studio-scroll">
        <div className="flex items-center gap-1.5 px-4 py-2 min-w-max">
          {MODE_ITEMS.map(({ id, icon: Icon }) => {
            const active = activeMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveMode(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                    : 'text-[var(--text-secondary)] border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.modes[id]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}

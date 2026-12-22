import React, { useState } from 'react';
import { Bookmark, Copy, Trash2 } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { formatBoxShadowLayers } from '../utils/shadowMath';

const CATEGORIES = ['all', 'subtle', 'realistic', 'glow', 'crisp', 'inset'];

export default function PresetsSection() {
  const {
    lang,
    t,
    presets,
    applyPreset,
    savedShadows,
    setSavedShadows,
    setActiveMode,
    setShadowState,
    setStageBg,
    setObjectColor,
    incrementStat,
    showToast,
  } = useStudio();

  const [view, setView] = useState('curated');
  const [category, setCategory] = useState('all');

  const filteredPresets =
    category === 'all' ? presets : presets.filter((p) => p.category === category);

  const handleApplySaved = (item) => {
    if (item.mode === 'box') {
      applyPreset({
        layers: item.layers,
        stageBg: item.stageBg,
        cardColor: item.cardColor,
      });
    } else if (item.mode === 'neumorphism' && item.neuConfig) {
      setActiveMode('neumorphism');
      setShadowState((prev) => ({ ...prev, neuConfig: { ...item.neuConfig } }));
      setStageBg(item.neuConfig.baseColor);
      showToast(t.toastPresetApplied);
    } else if (item.mode === 'text') {
      setActiveMode('text');
      setShadowState((prev) => ({
        ...prev,
        textConfig: { ...prev.textConfig, layers: item.layers },
      }));
      showToast(t.toastPresetApplied);
    } else if (item.mode === 'drop') {
      setActiveMode('drop');
      setShadowState((prev) => ({
        ...prev,
        dropConfig: { ...prev.dropConfig, layers: item.layers },
      }));
      showToast(t.toastPresetApplied);
    }
    if (item.cardColor) setObjectColor(item.cardColor);
  };

  const handleCopySaved = async (item) => {
    try {
      await navigator.clipboard.writeText(item.code || '');
      incrementStat('copies');
      showToast(t.toastCopied);
    } catch {
      showToast(t.toastCopied);
    }
  };

  const handleDeleteSaved = (id) => {
    setSavedShadows(savedShadows.filter((s) => s.id !== id));
  };

  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-5 mt-8">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] surface-transition p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView('curated')}
              className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                view === 'curated'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              {t.presetsTitle} ({presets.length})
            </button>
            <button
              type="button"
              onClick={() => setView('saved')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                view === 'saved'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>
                {t.mySavedTab} ({savedShadows.length})
              </span>
            </button>
          </div>

          {view === 'curated' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                    category === cat
                      ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              ))}
            </div>
          )}
        </div>

        {view === 'curated' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredPresets.map((preset) => {
              const title =
                typeof preset.name === 'string'
                  ? preset.name
                  : preset.name?.[lang] || preset.name?.en || preset.id;
              const shadowCss = formatBoxShadowLayers(preset.layers, false);

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="group text-left rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] hover:border-[var(--border-strong)] overflow-hidden transition-colors"
                >
                  <div
                    className="h-28 flex items-center justify-center p-4"
                    style={{ backgroundColor: preset.stageBg || '#E8ECF4' }}
                  >
                    <div
                      className="w-20 h-14 rounded-lg transition-transform duration-200 group-hover:-translate-y-0.5"
                      style={{
                        backgroundColor: preset.cardColor || '#FFFFFF',
                        boxShadow: shadowCss,
                      }}
                    />
                  </div>
                  <div className="px-3 py-2.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)]">
                    <span className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                      {title}
                    </span>
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)] shrink-0">
                      {preset.layers.length} {t.layersCount}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : savedShadows.length === 0 ? (
          <div className="py-10 text-center text-[13px] text-[var(--text-secondary)] rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-well)]">
            {t.noSavedYet}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {savedShadows.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => handleApplySaved(item)}
                  className="h-24 flex items-center justify-center p-4 w-full"
                  style={{
                    backgroundColor:
                      item.stageBg && item.stageBg !== 'transparent' ? item.stageBg : '#E8ECF4',
                  }}
                >
                  <div
                    className="w-20 h-12 rounded-lg"
                    style={{
                      backgroundColor: item.cardColor || '#FFFFFF',
                      boxShadow:
                        item.mode === 'box'
                          ? formatBoxShadowLayers(item.layers, false)
                          : '0 6px 16px rgba(15,23,42,0.12)',
                    }}
                  />
                </button>
                <div className="px-3 py-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                      {item.name}
                    </div>
                    <div className="font-mono-num text-[10px] uppercase text-[var(--text-muted)]">
                      {item.mode}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopySaved(item)}
                      title={t.exportItem}
                      className="p-1.5 rounded hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(item.id)}
                      title={t.deleteItem}
                      className="p-1.5 rounded hover:bg-[var(--bg-elevated)] text-[var(--accent-danger)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

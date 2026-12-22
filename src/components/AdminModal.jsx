import React, { useState, useMemo } from 'react';
import { X, Shield, Plus, Trash2, Download, RotateCcw, Lock } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { DEFAULT_THEME_VARS, EDITABLE_THEME_KEYS, DEFAULT_BG_SLIDES } from '../data/themes';
import { DEFAULT_PRESETS } from '../data/presets';

const PASS_HASH = 'nomonjon_alisherov';

function getLocalStorageSizeKb() {
  try {
    let total = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      const v = window.localStorage.getItem(k);
      if (k && v) total += (k.length + v.length) * 2;
    }
    return `${(total / 1024).toFixed(2)} KB`;
  } catch {
    return '0 KB';
  }
}

export default function AdminModal() {
  const {
    t,
    lang,
    adminModalOpen,
    setAdminModalOpen,
    themeOverrides,
    setThemeOverrides,
    bgSlides,
    setBgSlides,
    setActiveSlideIndex,
    sliderAutoPlay,
    setSliderAutoPlay,
    sliderInterval,
    setSliderInterval,
    presets,
    setPresets,
    activeBoxLayers,
    stageBg,
    objectColor,
    startupDefaults,
    setStartupDefaults,
    stats,
    showToast,
    resetAllSettings,
  } = useStudio();

  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('theme');

  const [editThemeTab, setEditThemeTab] = useState('dark');
  const [draftOverrides, setDraftOverrides] = useState(themeOverrides);

  const [newSlideName, setNewSlideName] = useState('');
  const [newSlideDarkBg, setNewSlideDarkBg] = useState('#11131A');
  const [newSlideDarkSurface, setNewSlideDarkSurface] = useState('#191C26');
  const [newSlideDarkAccent, setNewSlideDarkAccent] = useState('#7289FF');

  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetCat, setNewPresetCat] = useState('realistic');

  const storageSize = useMemo(() => (adminModalOpen ? getLocalStorageSizeKb() : '0 KB'), [
    adminModalOpen,
    themeOverrides,
    bgSlides,
    presets,
    stats,
  ]);

  if (!adminModalOpen) return null;

  const handleAuth = (e) => {
    e.preventDefault();
    if (password === PASS_HASH) {
      setAuthenticated(true);
      setDraftOverrides(themeOverrides);
      setPassword('');
      setAuthError('');
    } else {
      setAuthError(t.adminAuthError);
    }
  };

  const handleThemeVarChange = (key, value) => {
    const next = {
      ...draftOverrides,
      [editThemeTab]: {
        ...(draftOverrides[editThemeTab] || {}),
        [key]: value,
      },
    };
    setDraftOverrides(next);
    setThemeOverrides(next);
  };

  const handleSaveTheme = () => {
    setThemeOverrides(draftOverrides);
    showToast(t.toastAdminSaved);
  };

  const handleResetTheme = () => {
    const next = { ...themeOverrides, [editThemeTab]: {} };
    setDraftOverrides(next);
    setThemeOverrides(next);
    showToast(t.toastAdminReset);
  };

  const handleSlideFieldChange = (idx, modeKey, field, val) => {
    setBgSlides((prev) =>
      prev.map((s, i) =>
        i === idx
          ? {
              ...s,
              [modeKey]: {
                ...s[modeKey],
                [field]: val,
              },
            }
          : s
      )
    );
  };

  const handleAddSlide = (e) => {
    e.preventDefault();
    const name = newSlideName.trim();
    if (!name) return;
    const slide = {
      id: `custom-${Date.now()}`,
      name,
      dark: {
        bgApp: newSlideDarkBg,
        bgSurface: newSlideDarkSurface,
        bgElevated: '#222634',
        bgWell: newSlideDarkBg,
        borderSubtle: '#2E3446',
        accentPrimary: newSlideDarkAccent,
        accentPrimaryHover: newSlideDarkAccent,
        accentPrimaryInk: '#0B0D14',
        accentText: newSlideDarkAccent,
      },
      light: {
        bgApp: '#EEF1F6',
        bgSurface: '#FFFFFF',
        bgElevated: '#E4E8F0',
        bgWell: '#F5F7FA',
        borderSubtle: '#CFD6E2',
        accentPrimary: '#3B52D4',
        accentPrimaryHover: '#3045BD',
        accentPrimaryInk: '#FFFFFF',
        accentText: '#2E43BA',
      },
    };
    setBgSlides([...bgSlides, slide]);
    setNewSlideName('');
    showToast(t.toastAdminSaved);
  };

  const handleDeleteSlide = (idx) => {
    if (bgSlides.length <= 1) return;
    setBgSlides(bgSlides.filter((_, i) => i !== idx));
    setActiveSlideIndex(0);
  };

  const handleCreatePresetFromActive = (e) => {
    e.preventDefault();
    const name = newPresetName.trim();
    if (!name) return;
    const created = {
      id: `admin-preset-${Date.now()}`,
      category: newPresetCat,
      mode: 'box',
      name: { uz: name, en: name, ru: name },
      stageBg: stageBg === 'transparent' ? '#E8ECF4' : stageBg,
      cardColor: objectColor,
      layers: activeBoxLayers.map((l, i) => ({ ...l, id: `ap-${Date.now()}-${i}` })),
    };
    setPresets([created, ...presets]);
    setNewPresetName('');
    showToast(t.toastSaved);
  };

  const handleDeletePreset = (id) => {
    if (presets.length <= 1) return;
    setPresets(presets.filter((p) => p.id !== id));
  };

  const handleExportJson = () => {
    const payload = {
      themeOverrides,
      bgSlides,
      sliderAutoPlay,
      sliderInterval,
      presets,
      startupDefaults,
      stats,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shadowcraft-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--accent-text)]" />
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">{t.adminTitle}</h2>
          </div>
          <div className="flex items-center gap-2">
            {authenticated && (
              <button
                type="button"
                onClick={() => setAuthenticated(false)}
                className="text-[11px] px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {t.adminLogout}
              </button>
            )}
            <button
              type="button"
              onClick={() => setAdminModalOpen(false)}
              className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!authenticated ? (
          <form onSubmit={handleAuth} className="p-6 space-y-4 max-w-sm mx-auto w-full my-6">
            <div className="flex items-center gap-2 text-[var(--text-primary)] font-medium text-[14px]">
              <Lock className="w-4 h-4 text-[var(--accent-text)]" />
              <span>{t.adminAuthTitle}</span>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (authError) setAuthError('');
              }}
              placeholder={t.adminAuthPlaceholder}
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-lg text-[13px] bg-[var(--bg-well)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
            />
            {authError && <p className="text-[12px] text-[var(--accent-danger)]">{authError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg text-[13px] font-semibold btn-accent"
            >
              {t.adminAuthSubmit}
            </button>
          </form>
        ) : (
          <>
            <div className="px-5 pt-3 border-b border-[var(--border-subtle)] flex items-center gap-1 overflow-x-auto shrink-0">
              {['theme', 'slider', 'presets', 'stats'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-2 text-[12px] font-medium border-b-2 whitespace-nowrap transition-colors ${
                    activeTab === tab
                      ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.adminTabs[tab]}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto studio-scroll flex-1 space-y-4">
              {activeTab === 'theme' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[var(--bg-well)] border border-[var(--border-subtle)]">
                      {['dark', 'light'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setEditThemeTab(m)}
                          className={`px-3 py-1 rounded-md text-[12px] font-medium ${
                            editThemeTab === m
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'text-[var(--text-secondary)]'
                          }`}
                        >
                          {m === 'dark' ? t.adminDarkTab : t.adminLightTab}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleResetTheme}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {t.adminReset}
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveTheme}
                        className="px-3 py-1.5 rounded-md text-[11px] font-semibold btn-accent"
                      >
                        {t.adminSave}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {EDITABLE_THEME_KEYS.map((varKey) => {
                      const currentVal =
                        (draftOverrides[editThemeTab] && draftOverrides[editThemeTab][varKey]) ||
                        DEFAULT_THEME_VARS[editThemeTab][varKey];
                      return (
                        <div
                          key={varKey}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)]"
                        >
                          <span className="font-mono-num text-[11px] text-[var(--text-secondary)] truncate">
                            {varKey}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <input
                              type="color"
                              value={currentVal.startsWith('#') ? currentVal : '#7289FF'}
                              onChange={(e) => handleThemeVarChange(varKey, e.target.value)}
                              className="w-6 h-6 rounded border border-[var(--border-subtle)] bg-transparent p-0"
                            />
                            <input
                              type="text"
                              value={currentVal}
                              onChange={(e) => handleThemeVarChange(varKey, e.target.value)}
                              className="w-20 font-mono-num text-[11px] px-1.5 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'slider' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5">
                    <label className="flex items-center justify-between text-[12px] text-[var(--text-primary)]">
                      <span>{t.adminAutoPlayDefault}</span>
                      <input
                        type="checkbox"
                        checked={sliderAutoPlay}
                        onChange={(e) => setSliderAutoPlay(e.target.checked)}
                        className="accent-[var(--accent-primary)] w-4 h-4"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[12px] text-[var(--text-primary)]">
                      <span>{t.adminIntervalSec}</span>
                      <input
                        type="number"
                        min="3"
                        max="120"
                        value={sliderInterval}
                        onChange={(e) => setSliderInterval(Math.max(3, Number(e.target.value)))}
                        className="w-20 font-mono-num text-[12px] px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                      />
                    </label>
                  </div>

                  <div className="space-y-2">
                    {bgSlides.map((slide, idx) => (
                      <div
                        key={slide.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)]"
                      >
                        <span className="text-[12px] font-medium text-[var(--text-primary)] min-w-[130px]">
                          {slide.name}
                        </span>
                        <div className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                          <label className="flex items-center gap-1">
                            BG
                            <input
                              type="color"
                              value={slide.dark.bgApp}
                              onChange={(e) =>
                                handleSlideFieldChange(idx, 'dark', 'bgApp', e.target.value)
                              }
                              className="w-5 h-5 rounded border border-[var(--border-subtle)] bg-transparent p-0"
                            />
                          </label>
                          <label className="flex items-center gap-1">
                            Panel
                            <input
                              type="color"
                              value={slide.dark.bgSurface}
                              onChange={(e) =>
                                handleSlideFieldChange(idx, 'dark', 'bgSurface', e.target.value)
                              }
                              className="w-5 h-5 rounded border border-[var(--border-subtle)] bg-transparent p-0"
                            />
                          </label>
                          <label className="flex items-center gap-1">
                            Accent
                            <input
                              type="color"
                              value={slide.dark.accentPrimary}
                              onChange={(e) =>
                                handleSlideFieldChange(idx, 'dark', 'accentPrimary', e.target.value)
                              }
                              className="w-5 h-5 rounded border border-[var(--border-subtle)] bg-transparent p-0"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(idx)}
                            disabled={bgSlides.length <= 1}
                            className="p-1 text-[var(--accent-danger)] disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleAddSlide}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-2.5"
                  >
                    <span className="block text-[12px] font-semibold text-[var(--text-primary)]">
                      {t.adminAddSlide}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newSlideName}
                        onChange={(e) => setNewSlideName(e.target.value)}
                        placeholder={t.adminSlideName}
                        className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded text-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                      />
                      <input
                        type="color"
                        value={newSlideDarkBg}
                        onChange={(e) => setNewSlideDarkBg(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border border-[var(--border-subtle)]"
                      />
                      <input
                        type="color"
                        value={newSlideDarkSurface}
                        onChange={(e) => setNewSlideDarkSurface(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border border-[var(--border-subtle)]"
                      />
                      <input
                        type="color"
                        value={newSlideDarkAccent}
                        onChange={(e) => setNewSlideDarkAccent(e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border border-[var(--border-subtle)]"
                      />
                      <button
                        type="submit"
                        className="flex items-center gap-1 px-3 py-1.5 rounded text-[12px] font-semibold btn-accent"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {t.adminSave}
                      </button>
                    </div>
                  </form>

                  <button
                    type="button"
                    onClick={() => {
                      setBgSlides(DEFAULT_BG_SLIDES);
                      setActiveSlideIndex(0);
                      showToast(t.toastAdminReset);
                    }}
                    className="text-[11px] text-[var(--accent-text)] hover:underline"
                  >
                    {t.adminReset}
                  </button>
                </div>
              )}

              {activeTab === 'presets' && (
                <div className="space-y-4">
                  <form
                    onSubmit={handleCreatePresetFromActive}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-2.5"
                  >
                    <span className="block text-[12px] font-semibold text-[var(--text-primary)]">
                      {t.adminCreateFromActive}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newPresetName}
                        onChange={(e) => setNewPresetName(e.target.value)}
                        placeholder={t.adminPresetName}
                        className="flex-1 min-w-[150px] px-2.5 py-1.5 rounded text-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                      />
                      <select
                        value={newPresetCat}
                        onChange={(e) => setNewPresetCat(e.target.value)}
                        className="px-2.5 py-1.5 rounded text-[12px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                      >
                        {['subtle', 'realistic', 'glow', 'crisp', 'inset'].map((c) => (
                          <option key={c} value={c}>
                            {t.categories[c]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="flex items-center gap-1 px-3 py-1.5 rounded text-[12px] font-semibold btn-accent"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {t.adminSave}
                      </button>
                    </div>
                  </form>

                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-3">
                    <span className="block text-[12px] font-semibold text-[var(--text-primary)]">
                      {t.adminDefaultsTitle}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
                      <label className="space-y-1">
                        <span className="text-[var(--text-secondary)] block">{t.adminDefaultMode}</span>
                        <select
                          value={startupDefaults.mode}
                          onChange={(e) =>
                            setStartupDefaults({ ...startupDefaults, mode: e.target.value })
                          }
                          className="w-full px-2 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                        >
                          {['box', 'neumorphism', 'text', 'drop'].map((m) => (
                            <option key={m} value={m}>
                              {t.modes[m]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-[var(--text-secondary)] block">{t.adminDefaultStageBg}</span>
                        <input
                          type="color"
                          value={
                            startupDefaults.stageBg === 'transparent'
                              ? '#E8ECF4'
                              : startupDefaults.stageBg
                          }
                          onChange={(e) =>
                            setStartupDefaults({ ...startupDefaults, stageBg: e.target.value })
                          }
                          className="w-full h-8 rounded bg-transparent border border-[var(--border-subtle)]"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-[var(--text-secondary)] block">{t.adminDefaultExport}</span>
                        <select
                          value={startupDefaults.exportFormat}
                          onChange={(e) =>
                            setStartupDefaults({ ...startupDefaults, exportFormat: e.target.value })
                          }
                          className="w-full px-2 py-1.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                        >
                          {['css', 'tailwind', 'variable', 'react'].map((f) => (
                            <option key={f} value={f}>
                              {t.formats[f]}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto studio-scroll">
                    {presets.map((p) => {
                      const label =
                        typeof p.name === 'string' ? p.name : p.name?.[lang] || p.name?.en || p.id;
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between px-3 py-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[12px]"
                        >
                          <span className="text-[var(--text-primary)] truncate">{label}</span>
                          <button
                            type="button"
                            onClick={() => handleDeletePreset(p.id)}
                            disabled={presets.length <= 1}
                            className="p-1 text-[var(--accent-danger)] disabled:opacity-30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPresets(DEFAULT_PRESETS);
                      showToast(t.toastAdminReset);
                    }}
                    className="text-[11px] text-[var(--accent-text)] hover:underline"
                  >
                    {t.adminReset}
                  </button>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: t.adminStatCopies, value: stats.copies || 0 },
                      { label: t.adminStatPresets, value: stats.presetsApplied || 0 },
                      { label: t.adminStatImports, value: stats.imports || 0 },
                      { label: t.adminStatStorage, value: storageSize },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3"
                      >
                        <div className="text-[11px] text-[var(--text-secondary)]">{card.label}</div>
                        <div className="font-mono-num text-[18px] font-semibold text-[var(--text-primary)] mt-1">
                          {card.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.adminExportJson}
                    </button>

                    <button
                      type="button"
                      onClick={resetAllSettings}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12px] font-medium border border-[var(--accent-danger)] text-[var(--accent-danger)] hover:bg-[var(--bg-elevated)]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {t.adminResetAll}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

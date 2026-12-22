import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useHistory } from '../hooks/useHistory';
import { TRANSLATIONS } from '../data/translations';
import { DEFAULT_THEME_VARS, DEFAULT_BG_SLIDES } from '../data/themes';
import { DEFAULT_PRESETS } from '../data/presets';
import { generateRealisticLayers } from '../utils/shadowMath';

const StudioContext = createContext(null);

const INITIAL_AUTO_CONFIG = {
  elevation: 5,
  lightX: 0,
  lightY: -0.75,
  softness: 1,
  baseColor: '#1E293B',
  tintSaturation: 35,
};

const INITIAL_STUDIO_STATE = {
  boxEngine: 'auto',
  autoConfig: INITIAL_AUTO_CONFIG,
  manualLayers: generateRealisticLayers(INITIAL_AUTO_CONFIG),
  neuConfig: {
    baseColor: '#E4E9F2',
    shape: 'flat',
    size: 180,
    radius: 28,
    distance: 14,
    intensity: 0.14,
    blur: 28,
    angle: 'top-left',
  },
  textConfig: {
    sample: 'ShadowCraft',
    fontSize: 56,
    fontWeight: 700,
    color: '#111520',
    layers: [
      { id: 'txt-1', x: 0, y: 2, blur: 4, color: '#0F172A', opacity: 0.16, visible: true },
      { id: 'txt-2', x: 0, y: 10, blur: 20, color: '#0F172A', opacity: 0.12, visible: true },
    ],
  },
  dropConfig: {
    shape: 'star',
    customImageUrl: null,
    layers: [
      { id: 'drp-1', x: 0, y: 4, blur: 6, color: '#0F172A', opacity: 0.16, visible: true },
      { id: 'drp-2', x: 0, y: 14, blur: 22, color: '#1E293B', opacity: 0.18, visible: true },
    ],
  },
};

export function StudioProvider({ children }) {
  const [lang, setLang] = useLocalStorage('sc_lang', 'uz');
  const [themeMode, setThemeMode] = useLocalStorage('sc_theme_mode', 'dark');
  const [themeOverrides, setThemeOverrides] = useLocalStorage('sc_theme_overrides', {
    dark: {},
    light: {},
  });

  const [bgSlides, setBgSlides] = useLocalStorage('sc_bg_slides', DEFAULT_BG_SLIDES);
  const [activeSlideIndex, setActiveSlideIndex] = useLocalStorage('sc_active_slide', 0);
  const [sliderAutoPlay, setSliderAutoPlay] = useLocalStorage('sc_slider_autoplay', true);
  const [sliderInterval, setSliderInterval] = useLocalStorage('sc_slider_interval', 20);

  const [startupDefaults, setStartupDefaults] = useLocalStorage('sc_startup_defaults', {
    mode: 'box',
    stageBg: '#E8ECF4',
    exportFormat: 'css',
  });

  const [activeMode, setActiveMode] = useState(startupDefaults.mode || 'box');
  const [stageBg, setStageBg] = useState(startupDefaults.stageBg || '#E8ECF4');
  const [objectShape, setObjectShape] = useState('card');
  const [objectColor, setObjectColor] = useState('#FFFFFF');
  const [borderRadius, setBorderRadius] = useState(16);
  const [rimBorder, setRimBorder] = useState(false);
  const [hoverLift, setHoverLift] = useState(false);
  const [exportFormat, setExportFormat] = useState(startupDefaults.exportFormat || 'css');

  const [presets, setPresets] = useLocalStorage('sc_presets', DEFAULT_PRESETS);
  const [savedShadows, setSavedShadows] = useLocalStorage('sc_saved_shadows', []);
  const [stats, setStats] = useLocalStorage('sc_stats', {
    copies: 0,
    presetsApplied: 0,
    imports: 0,
  });

  const [toast, setToast] = useState(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const { state: shadowState, setState: setShadowState, undo, redo, canUndo, canRedo } =
    useHistory(INITIAL_STUDIO_STATE);

  const t = useMemo(() => TRANSLATIONS[lang] || TRANSLATIONS.uz, [lang]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const activeBoxLayers = useMemo(() => {
    if (shadowState.boxEngine === 'auto') {
      return generateRealisticLayers(shadowState.autoConfig);
    }
    return shadowState.manualLayers;
  }, [shadowState.boxEngine, shadowState.autoConfig, shadowState.manualLayers]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeMode);

    const baseVars = DEFAULT_THEME_VARS[themeMode] || DEFAULT_THEME_VARS.dark;
    const slide = bgSlides[activeSlideIndex] || bgSlides[0];
    const slidePalette = slide ? slide[themeMode] : null;
    const overrides = (themeOverrides && themeOverrides[themeMode]) || {};

    const merged = { ...baseVars };
    if (slidePalette) {
      merged['--bg-app'] = slidePalette.bgApp;
      merged['--bg-surface'] = slidePalette.bgSurface;
      merged['--bg-elevated'] = slidePalette.bgElevated;
      merged['--bg-well'] = slidePalette.bgWell;
      merged['--border-subtle'] = slidePalette.borderSubtle;
      merged['--accent-primary'] = slidePalette.accentPrimary;
      merged['--accent-primary-hover'] = slidePalette.accentPrimaryHover;
      merged['--accent-primary-ink'] = slidePalette.accentPrimaryInk;
      merged['--accent-text'] = slidePalette.accentText;
    }

    Object.keys(overrides).forEach((k) => {
      if (overrides[k]) {
        merged[k] = overrides[k];
      }
    });

    Object.entries(merged).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [themeMode, bgSlides, activeSlideIndex, themeOverrides]);

  const handleModeChange = useCallback(
    (nextMode) => {
      setActiveMode(nextMode);
      if (nextMode === 'neumorphism') {
        setStageBg(shadowState.neuConfig.baseColor);
      } else if (nextMode === 'drop' && stageBg === shadowState.neuConfig.baseColor) {
        setStageBg('transparent');
      }
    },
    [shadowState.neuConfig.baseColor, stageBg]
  );

  const incrementStat = useCallback(
    (key) => {
      setStats((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
    },
    [setStats]
  );

  const applyPreset = useCallback(
    (preset) => {
      setActiveMode('box');
      setShadowState((prev) => ({
        ...prev,
        boxEngine: 'manual',
        manualLayers: preset.layers.map((l, i) => ({
          ...l,
          id: `applied-${Date.now()}-${i}`,
          visible: l.visible !== false,
        })),
      }));
      if (preset.stageBg) setStageBg(preset.stageBg);
      if (preset.cardColor) setObjectColor(preset.cardColor);
      incrementStat('presetsApplied');
      showToast(t.toastPresetApplied);
    },
    [setShadowState, incrementStat, showToast, t.toastPresetApplied]
  );

  const resetAllSettings = useCallback(() => {
    setThemeOverrides({ dark: {}, light: {} });
    setBgSlides(DEFAULT_BG_SLIDES);
    setActiveSlideIndex(0);
    setSliderAutoPlay(true);
    setSliderInterval(20);
    setPresets(DEFAULT_PRESETS);
    setStartupDefaults({ mode: 'box', stageBg: '#E8ECF4', exportFormat: 'css' });
    showToast(t.toastAdminReset);
  }, [
    setThemeOverrides,
    setBgSlides,
    setActiveSlideIndex,
    setSliderAutoPlay,
    setSliderInterval,
    setPresets,
    setStartupDefaults,
    showToast,
    t.toastAdminReset,
  ]);

  const value = {
    lang,
    setLang,
    t,
    themeMode,
    setThemeMode,
    themeOverrides,
    setThemeOverrides,
    bgSlides,
    setBgSlides,
    activeSlideIndex,
    setActiveSlideIndex,
    sliderAutoPlay,
    setSliderAutoPlay,
    sliderInterval,
    setSliderInterval,
    startupDefaults,
    setStartupDefaults,
    activeMode,
    setActiveMode: handleModeChange,
    stageBg,
    setStageBg,
    objectShape,
    setObjectShape,
    objectColor,
    setObjectColor,
    borderRadius,
    setBorderRadius,
    rimBorder,
    setRimBorder,
    hoverLift,
    setHoverLift,
    exportFormat,
    setExportFormat,
    shadowState,
    setShadowState,
    activeBoxLayers,
    undo,
    redo,
    canUndo,
    canRedo,
    presets,
    setPresets,
    savedShadows,
    setSavedShadows,
    applyPreset,
    stats,
    incrementStat,
    toast,
    showToast,
    importModalOpen,
    setImportModalOpen,
    adminModalOpen,
    setAdminModalOpen,
    resetAllSettings,
  };

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used within StudioProvider');
  return ctx;
}

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Wand2, Sparkles, User, CheckCircle2 } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { STAGE_BG_PRESETS } from '../data/themes';
import {
  formatBoxShadowLayers,
  buildHoverLayers,
  computeNeumorphism,
  formatTextShadowLayers,
  formatDropShadowLayers,
  diagnoseShadow,
  getLuminance,
} from '../utils/shadowMath';

const OBJECT_SHAPES = ['card', 'button', 'badge', 'circle', 'profile'];

function DropSvgShape({ shape }) {
  if (shape === 'star') {
    return (
      <svg viewBox="0 0 120 120" className="w-36 h-36" fill="none">
        <path
          d="M60 10L74.5 41.2L108.5 45.4L83.4 68.8L90 102.5L60 85.8L30 102.5L36.6 68.8L11.5 45.4L45.5 41.2L60 10Z"
          fill="#7289FF"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (shape === 'bubble') {
    return (
      <svg viewBox="0 0 140 120" className="w-40 h-36" fill="none">
        <path
          d="M24 22H116C124.8 22 132 29.2 132 38V78C132 86.8 124.8 94 116 94H58L32 112V94H24C15.2 94 8 86.8 8 78V38C8 29.2 15.2 22 24 22Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="2.5"
        />
        <rect x="28" y="44" width="60" height="8" rx="4" fill="#3B52D4" />
        <rect x="28" y="62" width="84" height="7" rx="3.5" fill="#94A3B8" />
      </svg>
    );
  }
  if (shape === 'shield') {
    return (
      <svg viewBox="0 0 120 130" className="w-36 h-36" fill="none">
        <path
          d="M60 10L104 28V62C104 90 85.5 112 60 122C34.5 112 16 90 16 62V28L60 10Z"
          fill="#1E293B"
          stroke="#7289FF"
          strokeWidth="3"
        />
        <path
          d="M44 65L55 76L78 51"
          stroke="#45B591"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" className="w-36 h-36" fill="none">
      <rect x="44" y="44" width="52" height="52" rx="12" fill="#6E84FF" fillOpacity="0.65" />
      <rect x="24" y="24" width="52" height="52" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
    </svg>
  );
}

export default function PreviewStage() {
  const {
    t,
    activeMode,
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
    shadowState,
    setShadowState,
    activeBoxLayers,
    showToast,
  } = useStudio();

  const [isHovered, setIsHovered] = useState(false);

  const boxShadowCss = useMemo(() => {
    const layers = hoverLift && isHovered ? buildHoverLayers(activeBoxLayers) : activeBoxLayers;
    return formatBoxShadowLayers(layers, false);
  }, [activeBoxLayers, hoverLift, isHovered]);

  const neuResult = useMemo(
    () => computeNeumorphism(shadowState.neuConfig),
    [shadowState.neuConfig]
  );

  const textShadowCss = useMemo(
    () => formatTextShadowLayers(shadowState.textConfig.layers, false),
    [shadowState.textConfig.layers]
  );

  const dropShadowCss = useMemo(
    () => formatDropShadowLayers(shadowState.dropConfig.layers, false),
    [shadowState.dropConfig.layers]
  );

  const diagnostic = useMemo(
    () =>
      diagnoseShadow({
        mode: activeMode,
        stageBg,
        boxLayers: activeBoxLayers,
        dropLayers: shadowState.dropConfig.layers,
      }),
    [activeMode, stageBg, activeBoxLayers, shadowState.dropConfig.layers]
  );

  const handleAutoTune = () => {
    if (!diagnostic) return;
    if (diagnostic.type === 'dark-invisible') {
      setRimBorder(true);
      if (activeMode === 'box') {
        setShadowState((prev) => ({
          ...prev,
          boxEngine: 'manual',
          manualLayers: [
            { id: `tune-1-${Date.now()}`, x: 0, y: 0, blur: 0, spread: 1, color: '#7289FF', opacity: 0.3, inset: false, visible: true },
            { id: `tune-2-${Date.now()}`, x: 0, y: 12, blur: 28, spread: -6, color: '#7289FF', opacity: 0.24, inset: false, visible: true },
            { id: `tune-3-${Date.now()}`, x: 0, y: 20, blur: 44, spread: -10, color: '#000000', opacity: 0.55, inset: false, visible: true },
          ],
        }));
      } else if (activeMode === 'drop') {
        setShadowState((prev) => ({
          ...prev,
          dropConfig: {
            ...prev.dropConfig,
            layers: prev.dropConfig.layers.map((l) => ({
              ...l,
              color: '#7289FF',
              opacity: Math.min(0.42, Math.max(0.24, l.opacity)),
            })),
          },
        }));
      }
    } else if (diagnostic.type === 'light-harsh') {
      if (activeMode === 'box') {
        setShadowState((prev) => ({
          ...prev,
          boxEngine: 'manual',
          manualLayers: activeBoxLayers.map((l) => ({
            ...l,
            opacity: Number(Math.min(0.18, l.opacity * 0.38).toFixed(3)),
          })),
        }));
      } else if (activeMode === 'drop') {
        setShadowState((prev) => ({
          ...prev,
          dropConfig: {
            ...prev.dropConfig,
            layers: prev.dropConfig.layers.map((l) => ({
              ...l,
              opacity: Number(Math.min(0.24, l.opacity * 0.45).toFixed(3)),
            })),
          },
        }));
      }
    }
    showToast(t.toastAutoTuned);
  };

  const isTransparentStage = stageBg === 'transparent';
  const effectiveStageBg =
    activeMode === 'neumorphism' ? shadowState.neuConfig.baseColor : stageBg;
  const isObjectDark = getLuminance(objectColor) < 0.28;
  const cardTextPrimary = isObjectDark ? '#EDF0F5' : '#111520';
  const cardTextSecondary = isObjectDark ? '#9CA5B8' : '#525E75';
  const rimStyle = rimBorder
    ? `1px solid ${isObjectDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)'}`
    : '1px solid transparent';

  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] surface-transition overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">
            {t.stageTitle}
          </span>
          {hoverLift && activeMode === 'box' && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-text)]">
              {t.hoverHint}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STAGE_BG_PRESETS.map((preset) => {
            const active = stageBg === preset.color;
            return (
              <button
                key={preset.id}
                type="button"
                title={t[preset.labelKey]}
                onClick={() => setStageBg(preset.color)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] border transition-colors ${
                  active
                    ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`w-3 h-3 rounded-sm border border-[var(--border-strong)] ${
                    preset.checkerboard ? 'checkerboard-bg' : ''
                  }`}
                  style={!preset.checkerboard ? { backgroundColor: preset.color } : undefined}
                />
                <span className="hidden sm:inline">{t[preset.labelKey]}</span>
              </button>
            );
          })}

          <label
            title={t.stageCustomBg}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-[11px] border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
          >
            <input
              type="color"
              value={isTransparentStage ? '#E8ECF4' : effectiveStageBg}
              onChange={(e) => setStageBg(e.target.value)}
              className="w-3.5 h-3.5 rounded bg-transparent border-0 p-0"
            />
          </label>
        </div>
      </div>

      <div
        className={`relative min-h-[320px] sm:min-h-[360px] flex items-center justify-center p-8 sm:p-12 transition-colors duration-300 ${
          isTransparentStage && activeMode !== 'neumorphism' ? 'checkerboard-bg' : 'stage-dot-grid'
        }`}
        style={
          !isTransparentStage || activeMode === 'neumorphism'
            ? { backgroundColor: effectiveStageBg }
            : undefined
        }
      >
        {activeMode === 'box' && (
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
              backgroundColor: objectColor,
              borderRadius: objectShape === 'circle' ? '9999px' : `${borderRadius}px`,
              boxShadow: boxShadowCss,
              border: rimStyle,
              transform: hoverLift && isHovered ? 'translateY(-4px)' : 'translateY(0)',
              transition: 'box-shadow 0.25s ease, transform 0.25s ease, border-radius 0.2s ease',
            }}
            className="select-none"
          >
            {objectShape === 'card' && (
              <div className="w-64 sm:w-72 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{
                      backgroundColor: isObjectDark ? 'rgba(114,137,255,0.16)' : 'rgba(59,82,212,0.10)',
                      color: isObjectDark ? '#8C9FFF' : '#3B52D4',
                    }}
                  >
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <span
                    className="font-mono-num text-[11px] px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isObjectDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)',
                      color: cardTextSecondary,
                    }}
                  >
                    {activeBoxLayers.filter((l) => l.visible !== false).length} {t.layersCount}
                  </span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold" style={{ color: cardTextPrimary }}>
                    ShadowCraft Card
                  </h3>
                  <p className="text-[12px] mt-1 leading-relaxed" style={{ color: cardTextSecondary }}>
                    Layered elevation with natural light falloff and clean surface contrast.
                  </p>
                </div>
              </div>
            )}

            {objectShape === 'button' && (
              <div className="px-7 py-3.5 flex items-center gap-2 text-[14px] font-semibold" style={{ color: cardTextPrimary }}>
                <CheckCircle2 className="w-4 h-4 text-[#45B591]" />
                <span>Deploy Studio</span>
              </div>
            )}

            {objectShape === 'badge' && (
              <div className="px-5 py-2 flex items-center gap-2 text-[12px] font-medium" style={{ color: cardTextPrimary }}>
                <span className="w-2 h-2 rounded-full bg-[#45B591]" />
                <span>v2.4 Production Ready</span>
              </div>
            )}

            {objectShape === 'circle' && (
              <div className="w-36 h-36 flex items-center justify-center">
                <Sparkles className="w-9 h-9" style={{ color: isObjectDark ? '#8C9FFF' : '#3B52D4' }} />
              </div>
            )}

            {objectShape === 'profile' && (
              <div className="w-72 p-4 flex items-center gap-3.5">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isObjectDark ? '#282E3D' : '#E8ECF4',
                    color: isObjectDark ? '#EDF0F5' : '#3B52D4',
                  }}
                >
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold truncate" style={{ color: cardTextPrimary }}>
                    Nomonjon Alisherov
                  </div>
                  <div className="text-[12px] truncate" style={{ color: cardTextSecondary }}>
                    UI Engineer · ShadowCraft
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeMode === 'neumorphism' && (
          <div
            style={{
              width: `${shadowState.neuConfig.size}px`,
              height: `${shadowState.neuConfig.size}px`,
              borderRadius: `${shadowState.neuConfig.radius}px`,
              background: neuResult.background,
              boxShadow: neuResult.boxShadow,
              transition: 'all 0.2s ease',
            }}
            className="flex items-center justify-center select-none"
          >
            <span
              className="font-mono-num text-[12px] font-medium opacity-60"
              style={{ color: getLuminance(shadowState.neuConfig.baseColor) < 0.35 ? '#EDF0F5' : '#111520' }}
            >
              {shadowState.neuConfig.shape.toUpperCase()}
            </span>
          </div>
        )}

        {activeMode === 'text' && (
          <div
            className="text-center break-words max-w-full px-4 select-none"
            style={{
              fontSize: `${shadowState.textConfig.fontSize}px`,
              fontWeight: shadowState.textConfig.fontWeight,
              color: shadowState.textConfig.color,
              textShadow: textShadowCss,
              lineHeight: 1.15,
            }}
          >
            {shadowState.textConfig.sample || t.textPlaceholder}
          </div>
        )}

        {activeMode === 'drop' && (
          <div
            style={{ filter: dropShadowCss, transition: 'filter 0.2s ease' }}
            className="flex items-center justify-center select-none"
          >
            {shadowState.dropConfig.customImageUrl ? (
              <img
                src={shadowState.dropConfig.customImageUrl}
                alt="Uploaded preview"
                className="max-w-[220px] max-h-[220px] object-contain"
              />
            ) : (
              <DropSvgShape shape={shadowState.dropConfig.shape} />
            )}
          </div>
        )}
      </div>

      {diagnostic && (
        <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-well)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12px] text-[var(--accent-warn)]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              {diagnostic.type === 'dark-invisible' ? t.diagDarkInvisible : t.diagLightHarsh}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAutoTune}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium btn-accent shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5" />
            {t.autoTune}
          </button>
        </div>
      )}

      {activeMode === 'box' && (
        <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1">
            {OBJECT_SHAPES.map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => setObjectShape(shape)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                  objectShape === shape
                    ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-well)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t.objectShapes[shape]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-secondary)]">
            <label className="flex items-center gap-1.5">
              <span>{t.objectColor}</span>
              <input
                type="color"
                value={objectColor}
                onChange={(e) => setObjectColor(e.target.value)}
                className="w-5 h-5 rounded border border-[var(--border-subtle)] bg-transparent p-0"
              />
            </label>

            <label className="flex items-center gap-1.5">
              <span>{t.borderRadius}</span>
              <input
                type="range"
                min="0"
                max="36"
                step="2"
                value={borderRadius}
                onChange={(e) => setBorderRadius(Number(e.target.value))}
                className="studio-slider !w-16"
              />
              <span className="font-mono-num text-[var(--text-primary)] w-7">{borderRadius}px</span>
            </label>

            <label className="flex items-center gap-1.5 select-none">
              <input
                type="checkbox"
                checked={rimBorder}
                onChange={(e) => setRimBorder(e.target.checked)}
                className="accent-[var(--accent-primary)] w-3.5 h-3.5"
              />
              <span>{t.rimBorder}</span>
            </label>

            <label className="flex items-center gap-1.5 select-none">
              <input
                type="checkbox"
                checked={hoverLift}
                onChange={(e) => setHoverLift(e.target.checked)}
                className="accent-[var(--accent-primary)] w-3.5 h-3.5"
              />
              <span>{t.hoverLift}</span>
            </label>
          </div>
        </div>
      )}
    </section>
  );
}

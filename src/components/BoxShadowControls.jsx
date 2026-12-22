import React, { useState } from 'react';
import {
  Plus,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import LightPad from './LightPad';
import { generateRealisticLayers, generateHarmonicRandom } from '../utils/shadowMath';

const QUICK_TINTS = ['#0F172A', '#1E293B', '#32325D', '#1E3A5F', '#2B241B', '#7289FF', '#45B591', '#000000'];

export default function BoxShadowControls() {
  const { t, shadowState, setShadowState, activeBoxLayers } = useStudio();
  const [selectedLayerIdx, setSelectedLayerIdx] = useState(0);

  const { boxEngine, autoConfig, manualLayers } = shadowState;
  const safeIdx = Math.min(selectedLayerIdx, Math.max(0, manualLayers.length - 1));
  const currentLayer = manualLayers[safeIdx] || manualLayers[0];

  const updateAuto = (patch) => {
    setShadowState((prev) => ({
      ...prev,
      boxEngine: 'auto',
      autoConfig: { ...prev.autoConfig, ...patch },
    }));
  };

  const switchToManual = () => {
    setShadowState((prev) => ({
      ...prev,
      boxEngine: 'manual',
      manualLayers:
        prev.boxEngine === 'auto' ? generateRealisticLayers(prev.autoConfig) : prev.manualLayers,
    }));
    setSelectedLayerIdx(0);
  };

  const updateLayer = (idx, patch) => {
    setShadowState((prev) => ({
      ...prev,
      boxEngine: 'manual',
      manualLayers: prev.manualLayers.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    }));
  };

  const addLayer = () => {
    if (manualLayers.length >= 6) return;
    const newLayer = {
      id: `layer-${Date.now()}`,
      x: 0,
      y: 8,
      blur: 20,
      spread: -2,
      color: '#0F172A',
      opacity: 0.14,
      inset: false,
      visible: true,
    };
    setShadowState((prev) => ({
      ...prev,
      boxEngine: 'manual',
      manualLayers: [...prev.manualLayers, newLayer],
    }));
    setSelectedLayerIdx(manualLayers.length);
  };

  const duplicateLayer = (idx) => {
    if (manualLayers.length >= 6) return;
    const target = manualLayers[idx];
    const copy = {
      ...target,
      id: `layer-${Date.now()}`,
      y: Math.min(80, target.y + 4),
      blur: Math.min(120, target.blur + 6),
    };
    const next = [...manualLayers];
    next.splice(idx + 1, 0, copy);
    setShadowState((prev) => ({ ...prev, boxEngine: 'manual', manualLayers: next }));
    setSelectedLayerIdx(idx + 1);
  };

  const removeLayer = (idx) => {
    if (manualLayers.length <= 1) return;
    const next = manualLayers.filter((_, i) => i !== idx);
    setShadowState((prev) => ({ ...prev, boxEngine: 'manual', manualLayers: next }));
    setSelectedLayerIdx(Math.max(0, idx - 1));
  };

  const moveLayer = (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= manualLayers.length) return;
    const next = [...manualLayers];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    setShadowState((prev) => ({ ...prev, boxEngine: 'manual', manualLayers: next }));
    setSelectedLayerIdx(targetIdx);
  };

  const handleManualLightPad = (lx, ly) => {
    setShadowState((prev) => ({
      ...prev,
      boxEngine: 'manual',
      manualLayers: prev.manualLayers.map((l, i) => {
        const scale = (i + 1) * 7;
        return {
          ...l,
          x: Math.round(-lx * scale),
          y: Math.round(-ly * scale),
        };
      }),
    }));
  };

  const handleHarmonicRandom = () => {
    const rndLayers = generateHarmonicRandom();
    setShadowState((prev) => ({
      ...prev,
      boxEngine: 'manual',
      manualLayers: rndLayers,
    }));
    setSelectedLayerIdx(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--bg-well)] border border-[var(--border-subtle)] flex-1">
          <button
            type="button"
            onClick={() => setShadowState((prev) => ({ ...prev, boxEngine: 'auto' }))}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-[12px] font-medium transition-colors ${
              boxEngine === 'auto'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                : 'text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.boxEngineAuto}</span>
          </button>
          <button
            type="button"
            onClick={switchToManual}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-[12px] font-medium transition-colors ${
              boxEngine === 'manual'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)]'
                : 'text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.boxEngineManual}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleHarmonicRandom}
          title={t.harmonicRandom}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors shrink-0"
        >
          <Shuffle className="w-3.5 h-3.5 text-[var(--accent-text)]" />
          <span className="hidden sm:inline">{t.harmonicRandom}</span>
        </button>
      </div>

      {boxEngine === 'auto' ? (
        <div className="space-y-4">
          <LightPad
            lightX={autoConfig.lightX}
            lightY={autoConfig.lightY}
            onChange={(lx, ly) => updateAuto({ lightX: lx, lightY: ly })}
          />

          <div className="space-y-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5">
            <div>
              <div className="flex justify-between text-[12px] mb-1.5">
                <span className="text-[var(--text-secondary)]">{t.elevation}</span>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {autoConfig.elevation} / 10 ({activeBoxLayers.length} {t.layersCount})
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={autoConfig.elevation}
                onChange={(e) => updateAuto({ elevation: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-[12px] mb-1.5">
                <span className="text-[var(--text-secondary)]">{t.softness}</span>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {autoConfig.softness.toFixed(2)}x
                </span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2"
                step="0.05"
                value={autoConfig.softness}
                onChange={(e) => updateAuto({ softness: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-[12px] mb-1.5">
                <span className="text-[var(--text-secondary)]">{t.tintSaturation}</span>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {autoConfig.tintSaturation}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                step="1"
                value={autoConfig.tintSaturation}
                onChange={(e) => updateAuto({ tintSaturation: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[12px] mb-1.5">
                <span className="text-[var(--text-secondary)]">{t.shadowBaseColor}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={autoConfig.baseColor}
                    onChange={(e) => updateAuto({ baseColor: e.target.value })}
                    className="w-6 h-6 rounded border border-[var(--border-subtle)] bg-transparent p-0"
                  />
                  <span className="font-mono-num text-[11px] uppercase text-[var(--text-primary)]">
                    {autoConfig.baseColor}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_TINTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateAuto({ baseColor: c })}
                    style={{ backgroundColor: c }}
                    title={c}
                    className={`w-6 h-6 rounded-md border transition-transform ${
                      autoConfig.baseColor.toLowerCase() === c.toLowerCase()
                        ? 'border-[var(--accent-primary)] scale-110'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={switchToManual}
            className="w-full py-2 px-3 rounded-lg text-[12px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            {t.convertToManual} ({activeBoxLayers.length} {t.layersCount})
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                {t.layersTitle} ({manualLayers.length}/6)
              </span>
              <button
                type="button"
                onClick={addLayer}
                disabled={manualLayers.length >= 6}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium btn-accent disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.addLayer}
              </button>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto studio-scroll pr-0.5">
              {manualLayers.map((layer, idx) => {
                const isSelected = idx === safeIdx;
                return (
                  <div
                    key={layer.id}
                    onClick={() => setSelectedLayerIdx(idx)}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border text-[12px] transition-colors ${
                      isSelected
                        ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-[var(--border-subtle)] shrink-0"
                        style={{ backgroundColor: layer.color, opacity: Math.max(0.25, layer.opacity) }}
                      />
                      <span className="font-medium truncate">
                        {t.layerLabel} {idx + 1}
                      </span>
                      <span className="font-mono-num text-[11px] text-[var(--text-muted)] truncate hidden sm:inline">
                        {layer.x} {layer.y} {layer.blur} {layer.spread}
                      </span>
                      {layer.inset && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-[var(--accent-soft)] text-[var(--accent-text)]">
                          inset
                        </span>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-0.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => updateLayer(idx, { visible: layer.visible === false })}
                        className="p-1 rounded hover:bg-[var(--bg-well)] text-[var(--text-secondary)]"
                        title="Toggle visibility"
                      >
                        {layer.visible === false ? (
                          <EyeOff className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLayer(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-[var(--bg-well)] text-[var(--text-secondary)] disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLayer(idx, 1)}
                        disabled={idx === manualLayers.length - 1}
                        className="p-1 rounded hover:bg-[var(--bg-well)] text-[var(--text-secondary)] disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateLayer(idx)}
                        disabled={manualLayers.length >= 6}
                        className="p-1 rounded hover:bg-[var(--bg-well)] text-[var(--text-secondary)] disabled:opacity-30"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLayer(idx)}
                        disabled={manualLayers.length <= 1}
                        className="p-1 rounded hover:bg-[var(--bg-well)] text-[var(--accent-danger)] disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {currentLayer && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[var(--text-primary)]">
                  {t.layerLabel} {safeIdx + 1}
                </span>
                <label className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)] select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(currentLayer.inset)}
                    onChange={(e) => updateLayer(safeIdx, { inset: e.target.checked })}
                    className="accent-[var(--accent-primary)] w-3.5 h-3.5"
                  />
                  {t.inset}
                </label>
              </div>

              {[
                { key: 'x', label: t.offsetX, min: -80, max: 80, step: 1, unit: 'px' },
                { key: 'y', label: t.offsetY, min: -80, max: 80, step: 1, unit: 'px' },
                { key: 'blur', label: t.blur, min: 0, max: 120, step: 1, unit: 'px' },
                { key: 'spread', label: t.spread, min: -40, max: 60, step: 1, unit: 'px' },
                { key: 'opacity', label: t.opacity, min: 0, max: 1, step: 0.01, unit: '' },
              ].map((ctrl) => (
                <div key={ctrl.key}>
                  <div className="flex justify-between text-[12px] mb-1">
                    <span className="text-[var(--text-secondary)]">{ctrl.label}</span>
                    <span className="font-mono-num text-[var(--text-primary)]">
                      {ctrl.key === 'opacity'
                        ? Number(currentLayer[ctrl.key]).toFixed(2)
                        : `${currentLayer[ctrl.key]}${ctrl.unit}`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={ctrl.step}
                    value={currentLayer[ctrl.key]}
                    onChange={(e) => updateLayer(safeIdx, { [ctrl.key]: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
              ))}

              <div>
                <div className="flex items-center justify-between text-[12px] mb-1.5">
                  <span className="text-[var(--text-secondary)]">{t.color}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={currentLayer.color}
                      onChange={(e) => updateLayer(safeIdx, { color: e.target.value })}
                      className="w-6 h-6 rounded border border-[var(--border-subtle)] bg-transparent p-0"
                    />
                    <span className="font-mono-num text-[11px] uppercase text-[var(--text-primary)]">
                      {currentLayer.color}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {QUICK_TINTS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => updateLayer(safeIdx, { color: c })}
                      style={{ backgroundColor: c }}
                      title={c}
                      className={`w-6 h-6 rounded-md border transition-transform ${
                        currentLayer.color.toLowerCase() === c.toLowerCase()
                          ? 'border-[var(--accent-primary)] scale-110'
                          : 'border-[var(--border-subtle)]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <LightPad
            lightX={autoConfig.lightX}
            lightY={autoConfig.lightY}
            onChange={(lx, ly) => {
              setShadowState((prev) => ({
                ...prev,
                autoConfig: { ...prev.autoConfig, lightX: lx, lightY: ly },
              }));
              handleManualLightPad(lx, ly);
            }}
          />
        </div>
      )}
    </div>
  );
}

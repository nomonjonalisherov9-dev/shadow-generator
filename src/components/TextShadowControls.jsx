import React, { useState } from 'react';
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export default function TextShadowControls() {
  const { t, shadowState, setShadowState } = useStudio();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const { textConfig } = shadowState;
  const safeIdx = Math.min(selectedIdx, Math.max(0, textConfig.layers.length - 1));
  const activeLayer = textConfig.layers[safeIdx];

  const updateText = (patch) => {
    setShadowState((prev) => ({
      ...prev,
      textConfig: { ...prev.textConfig, ...patch },
    }));
  };

  const updateLayer = (idx, patch) => {
    setShadowState((prev) => ({
      ...prev,
      textConfig: {
        ...prev.textConfig,
        layers: prev.textConfig.layers.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
      },
    }));
  };

  const addLayer = () => {
    if (textConfig.layers.length >= 5) return;
    const next = [
      ...textConfig.layers,
      {
        id: `txt-${Date.now()}`,
        x: 0,
        y: 6,
        blur: 14,
        color: '#0F172A',
        opacity: 0.18,
        visible: true,
      },
    ];
    updateText({ layers: next });
    setSelectedIdx(next.length - 1);
  };

  const removeLayer = (idx) => {
    if (textConfig.layers.length <= 1) return;
    const next = textConfig.layers.filter((_, i) => i !== idx);
    updateText({ layers: next });
    setSelectedIdx(Math.max(0, idx - 1));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-3.5">
        <div>
          <label className="block text-[12px] text-[var(--text-secondary)] mb-1.5">
            {t.textSample}
          </label>
          <input
            type="text"
            value={textConfig.sample}
            onChange={(e) => updateText({ sample: e.target.value })}
            placeholder={t.textPlaceholder}
            className="w-full px-3 py-2 rounded-md text-[13px] bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-strong)]"
          />
        </div>

        <div>
          <div className="flex justify-between text-[12px] mb-1">
            <span className="text-[var(--text-secondary)]">{t.fontSize}</span>
            <span className="font-mono-num text-[var(--text-primary)]">{textConfig.fontSize}px</span>
          </div>
          <input
            type="range"
            min="24"
            max="96"
            step="2"
            value={textConfig.fontSize}
            onChange={(e) => updateText({ fontSize: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>

        <div>
          <div className="flex justify-between text-[12px] mb-1">
            <span className="text-[var(--text-secondary)]">{t.fontWeight}</span>
            <span className="font-mono-num text-[var(--text-primary)]">{textConfig.fontWeight}</span>
          </div>
          <input
            type="range"
            min="400"
            max="900"
            step="100"
            value={textConfig.fontWeight}
            onChange={(e) => updateText({ fontWeight: Number(e.target.value) })}
            className="studio-slider"
          />
        </div>

        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[var(--text-secondary)]">{t.textColor}</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={textConfig.color}
              onChange={(e) => updateText({ color: e.target.value })}
              className="w-6 h-6 rounded border border-[var(--border-subtle)] bg-transparent p-0"
            />
            <span className="font-mono-num text-[11px] uppercase text-[var(--text-primary)]">
              {textConfig.color}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[12px] font-medium text-[var(--text-secondary)]">
            {t.layersTitle} ({textConfig.layers.length}/5)
          </span>
          <button
            type="button"
            onClick={addLayer}
            disabled={textConfig.layers.length >= 5}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium btn-accent disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addLayer}
          </button>
        </div>

        <div className="space-y-1.5">
          {textConfig.layers.map((layer, idx) => (
            <div
              key={layer.id}
              onClick={() => setSelectedIdx(idx)}
              className={`flex items-center justify-between px-2.5 py-2 rounded-md border text-[12px] ${
                idx === safeIdx
                  ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-3.5 h-3.5 rounded-sm border border-[var(--border-subtle)]"
                  style={{ backgroundColor: layer.color }}
                />
                <span>
                  {t.layerLabel} {idx + 1}
                </span>
                <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                  {layer.x} {layer.y} {layer.blur}
                </span>
              </div>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => updateLayer(idx, { visible: layer.visible === false })}
                  className="p-1 rounded hover:bg-[var(--bg-well)] text-[var(--text-secondary)]"
                >
                  {layer.visible === false ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => removeLayer(idx)}
                  disabled={textConfig.layers.length <= 1}
                  className="p-1 rounded hover:bg-[var(--bg-well)] text-[var(--accent-danger)] disabled:opacity-30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeLayer && (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-3.5">
          {[
            { key: 'x', label: t.offsetX, min: -40, max: 40, step: 1, unit: 'px' },
            { key: 'y', label: t.offsetY, min: -40, max: 40, step: 1, unit: 'px' },
            { key: 'blur', label: t.blur, min: 0, max: 60, step: 1, unit: 'px' },
            { key: 'opacity', label: t.opacity, min: 0, max: 1, step: 0.01, unit: '' },
          ].map((ctrl) => (
            <div key={ctrl.key}>
              <div className="flex justify-between text-[12px] mb-1">
                <span className="text-[var(--text-secondary)]">{ctrl.label}</span>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {ctrl.key === 'opacity'
                    ? Number(activeLayer[ctrl.key]).toFixed(2)
                    : `${activeLayer[ctrl.key]}${ctrl.unit}`}
                </span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={activeLayer[ctrl.key]}
                onChange={(e) => updateLayer(safeIdx, { [ctrl.key]: Number(e.target.value) })}
                className="studio-slider"
              />
            </div>
          ))}

          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[var(--text-secondary)]">{t.color}</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={activeLayer.color}
                onChange={(e) => updateLayer(safeIdx, { color: e.target.value })}
                className="w-6 h-6 rounded border border-[var(--border-subtle)] bg-transparent p-0"
              />
              <span className="font-mono-num text-[11px] uppercase text-[var(--text-primary)]">
                {activeLayer.color}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

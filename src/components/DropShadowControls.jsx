import React, { useState, useRef } from 'react';
import { Plus, Trash2, Eye, EyeOff, Upload, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

const DROP_SHAPES = ['star', 'bubble', 'shield', 'spark'];

export default function DropShadowControls() {
  const { t, shadowState, setShadowState } = useStudio();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const fileInputRef = useRef(null);
  const { dropConfig } = shadowState;

  const safeIdx = Math.min(selectedIdx, Math.max(0, dropConfig.layers.length - 1));
  const activeLayer = dropConfig.layers[safeIdx];

  const updateDrop = (patch) => {
    setShadowState((prev) => ({
      ...prev,
      dropConfig: { ...prev.dropConfig, ...patch },
    }));
  };

  const updateLayer = (idx, patch) => {
    setShadowState((prev) => ({
      ...prev,
      dropConfig: {
        ...prev.dropConfig,
        layers: prev.dropConfig.layers.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
      },
    }));
  };

  const addLayer = () => {
    if (dropConfig.layers.length >= 4) return;
    const next = [
      ...dropConfig.layers,
      {
        id: `drp-${Date.now()}`,
        x: 0,
        y: 12,
        blur: 18,
        color: '#0F172A',
        opacity: 0.2,
        visible: true,
      },
    ];
    updateDrop({ layers: next });
    setSelectedIdx(next.length - 1);
  };

  const removeLayer = (idx) => {
    if (dropConfig.layers.length <= 1) return;
    const next = dropConfig.layers.filter((_, i) => i !== idx);
    updateDrop({ layers: next });
    setSelectedIdx(Math.max(0, idx - 1));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateDrop({ customImageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-3">
        <span className="block text-[12px] text-[var(--text-secondary)]">{t.dropShape}</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {DROP_SHAPES.map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => updateDrop({ shape, customImageUrl: null })}
              className={`py-1.5 px-2 rounded-md text-[12px] font-medium border transition-colors ${
                !dropConfig.customImageUrl && dropConfig.shape === shape
                  ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.dropShapes[shape]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/svg+xml,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-[12px] font-medium bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            <span>{t.uploadImage}</span>
          </button>
          {dropConfig.customImageUrl && (
            <button
              type="button"
              onClick={() => updateDrop({ customImageUrl: null })}
              className="flex items-center gap-1 py-2 px-2.5 rounded-md text-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-danger)]"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.clearUpload}</span>
            </button>
          )}
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">{t.uploadHint}</p>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[12px] font-medium text-[var(--text-secondary)]">
            {t.layersTitle} ({dropConfig.layers.length}/4)
          </span>
          <button
            type="button"
            onClick={addLayer}
            disabled={dropConfig.layers.length >= 4}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium btn-accent disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addLayer}
          </button>
        </div>

        <div className="space-y-1.5">
          {dropConfig.layers.map((layer, idx) => (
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
                  disabled={dropConfig.layers.length <= 1}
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
            { key: 'x', label: t.offsetX, min: -50, max: 50, step: 1, unit: 'px' },
            { key: 'y', label: t.offsetY, min: -50, max: 50, step: 1, unit: 'px' },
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

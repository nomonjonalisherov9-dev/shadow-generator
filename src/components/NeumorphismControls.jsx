import React from 'react';
import { useStudio } from '../context/StudioContext';

const NEU_SWATCHES = ['#E4E9F2', '#EEF1F6', '#ECE6DC', '#D8E3E8', '#1E2430', '#23272F'];
const SHAPES = ['flat', 'concave', 'convex', 'pressed'];
const ANGLES = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

export default function NeumorphismControls() {
  const { t, shadowState, setShadowState, setStageBg } = useStudio();
  const { neuConfig } = shadowState;

  const updateNeu = (patch) => {
    setShadowState((prev) => ({
      ...prev,
      neuConfig: { ...prev.neuConfig, ...patch },
    }));
    if (patch.baseColor) {
      setStageBg(patch.baseColor);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-3">
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[var(--text-secondary)]">{t.neuBaseColor}</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={neuConfig.baseColor}
              onChange={(e) => updateNeu({ baseColor: e.target.value })}
              className="w-6 h-6 rounded border border-[var(--border-subtle)] bg-transparent p-0"
            />
            <span className="font-mono-num text-[11px] uppercase text-[var(--text-primary)]">
              {neuConfig.baseColor}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {NEU_SWATCHES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => updateNeu({ baseColor: c })}
              style={{ backgroundColor: c }}
              className={`w-7 h-7 rounded-md border transition-transform ${
                neuConfig.baseColor.toLowerCase() === c.toLowerCase()
                  ? 'border-[var(--accent-primary)] scale-110'
                  : 'border-[var(--border-subtle)]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-2.5">
        <span className="block text-[12px] text-[var(--text-secondary)]">{t.neuShape}</span>
        <div className="grid grid-cols-2 gap-1.5">
          {SHAPES.map((shape) => (
            <button
              key={shape}
              type="button"
              onClick={() => updateNeu({ shape })}
              className={`py-2 px-2.5 rounded-md text-[12px] font-medium border transition-colors ${
                neuConfig.shape === shape
                  ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.neuShapes[shape]}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-3.5">
        {[
          { key: 'size', label: t.neuSize, min: 100, max: 280, step: 4, unit: 'px' },
          { key: 'radius', label: t.neuRadius, min: 0, max: 140, step: 2, unit: 'px' },
          { key: 'distance', label: t.neuDistance, min: 4, max: 40, step: 1, unit: 'px' },
          { key: 'intensity', label: t.neuIntensity, min: 0.05, max: 0.35, step: 0.01, unit: '' },
          { key: 'blur', label: t.neuBlur, min: 4, max: 80, step: 1, unit: 'px' },
        ].map((ctrl) => (
          <div key={ctrl.key}>
            <div className="flex justify-between text-[12px] mb-1">
              <span className="text-[var(--text-secondary)]">{ctrl.label}</span>
              <span className="font-mono-num text-[var(--text-primary)]">
                {ctrl.key === 'intensity'
                  ? Number(neuConfig[ctrl.key]).toFixed(2)
                  : `${neuConfig[ctrl.key]}${ctrl.unit}`}
              </span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={neuConfig[ctrl.key]}
              onChange={(e) => updateNeu({ [ctrl.key]: Number(e.target.value) })}
              className="studio-slider"
            />
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3.5 space-y-2.5">
        <span className="block text-[12px] text-[var(--text-secondary)]">{t.neuAngle}</span>
        <div className="grid grid-cols-2 gap-1.5">
          {ANGLES.map((angle) => (
            <button
              key={angle}
              type="button"
              onClick={() => updateNeu({ angle })}
              className={`py-1.5 px-2.5 rounded-md text-[12px] font-medium border transition-colors ${
                neuConfig.angle === angle
                  ? 'bg-[var(--bg-elevated)] border-[var(--border-strong)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.neuAngles[angle]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

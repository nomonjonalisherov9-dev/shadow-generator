import React, { useRef } from 'react';
import { Sun, RotateCcw } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export default function LightPad({ lightX, lightY, onChange }) {
  const { t } = useStudio();
  const padRef = useRef(null);

  const updateFromPointer = (clientX, clientY) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
    const clampedX = Math.max(-1, Math.min(1, Number(nx.toFixed(2))));
    const clampedY = Math.max(-1, Math.min(1, Number(ny.toFixed(2))));
    onChange(clampedX, clampedY);
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      updateFromPointer(e.clientX, e.clientY);
    }
  };

  const dotLeft = `${((lightX + 1) / 2) * 100}%`;
  const dotTop = `${((lightY + 1) / 2) * 100}%`;

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-well)] p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12px] font-medium text-[var(--text-secondary)]">
          {t.lightDirection}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
            X:{lightX.toFixed(2)} Y:{lightY.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => onChange(0, -0.75)}
            className="flex items-center gap-1 text-[11px] text-[var(--accent-text)] hover:underline"
          >
            <RotateCcw className="w-3 h-3" />
            {t.resetLight}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          ref={padRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          className="relative w-28 h-28 shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] touch-none select-none overflow-hidden"
        >
          <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--border-subtle)] opacity-60" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-[var(--border-subtle)] opacity-60" />
          <div className="absolute left-1/2 top-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-elevated)]" />
          <div
            style={{ left: dotLeft, top: dotTop }}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center border border-[var(--bg-surface)] shadow-sm btn-accent"
          >
            <Sun className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="text-[12px] text-[var(--text-secondary)] space-y-1.5">
          <p className="leading-relaxed">{t.lightPadHint}</p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '↖', x: -0.65, y: -0.65 },
              { label: '↑', x: 0, y: -0.75 },
              { label: '↗', x: 0.65, y: -0.65 },
              { label: '↙', x: -0.65, y: 0.65 },
              { label: '↘', x: 0.65, y: 0.65 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => onChange(p.x, p.y)}
                className="w-7 h-7 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-[12px] text-[var(--text-primary)] transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export default function BackgroundSlider() {
  const {
    t,
    themeMode,
    bgSlides,
    activeSlideIndex,
    setActiveSlideIndex,
    sliderAutoPlay,
    setSliderAutoPlay,
    sliderInterval,
  } = useStudio();

  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);

  const safeIndex = bgSlides.length > 0 ? activeSlideIndex % bgSlides.length : 0;
  const activeSlide = bgSlides[safeIndex] || bgSlides[0];

  useEffect(() => {
    setProgress(0);
  }, [safeIndex, sliderInterval, sliderAutoPlay]);

  useEffect(() => {
    if (!sliderAutoPlay || isHovered || bgSlides.length <= 1) return undefined;
    const stepMs = 100;
    const totalMs = Math.max(3, Number(sliderInterval) || 20) * 1000;
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / totalMs) * 100;
        if (next >= 100) {
          setActiveSlideIndex((idx) => (idx + 1) % bgSlides.length);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => clearInterval(timer);
  }, [sliderAutoPlay, isHovered, sliderInterval, bgSlides.length, setActiveSlideIndex]);

  const goPrev = () => {
    setActiveSlideIndex((idx) => (idx - 1 + bgSlides.length) % bgSlides.length);
  };

  const goNext = () => {
    setActiveSlideIndex((idx) => (idx + 1) % bgSlides.length);
  };

  return (
    <section
      className="max-w-[1400px] mx-auto px-4 sm:px-5 mt-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] surface-transition overflow-hidden">
        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">
              {t.sliderTitle}:
            </span>
            <span className="text-[12px] font-semibold text-[var(--text-primary)]">
              {activeSlide?.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 mr-1">
              {bgSlides.map((slide, idx) => {
                const pal = slide[themeMode] || slide.dark;
                const active = idx === safeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    title={slide.name}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`w-5 h-5 rounded-full border-2 transition-transform flex items-center justify-center ${
                      active
                        ? 'border-[var(--accent-primary)] scale-110'
                        : 'border-[var(--border-subtle)] hover:scale-105'
                    }`}
                    style={{ backgroundColor: pal.bgApp }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: pal.accentPrimary }}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous palette"
              className="p-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next palette"
              className="p-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setSliderAutoPlay((v) => !v)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              {sliderAutoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{sliderAutoPlay ? t.pause : t.play}</span>
            </button>
          </div>
        </div>

        <div className="h-[2px] w-full bg-[var(--bg-well)]">
          <div
            className="h-full bg-[var(--accent-primary)] transition-[width] duration-100 ease-linear"
            style={{ width: `${sliderAutoPlay ? progress : 0}%` }}
          />
        </div>
      </div>
    </section>
  );
}

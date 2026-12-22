import React from 'react';
import { Send, Shield } from 'lucide-react';
import { useStudio } from '../context/StudioContext';

export default function Footer() {
  const { t, setAdminModalOpen } = useStudio();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] surface-transition">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-5 py-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-[var(--text-secondary)]">
              {t.footerAuthorLabel}{' '}
              <strong className="font-semibold text-[var(--text-primary)]">
                Nomonjon Alisherov
              </strong>
            </span>

            <a
              href="https://t.me/nomonjon_alisherov"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[var(--accent-text)] hover:underline font-medium"
            >
              <Send className="w-3.5 h-3.5" />
              <span>@nomonjon_alisherov</span>
            </a>
          </div>

          <span className="text-[var(--text-muted)]">
            © {year} ShadowCraft Studio
          </span>
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">{t.footerPrivacy}</p>

        <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
            ShadowCraft CSS Studio · Offline-ready
          </span>
          <button
            type="button"
            onClick={() => setAdminModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-well)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <Shield className="w-3 h-3" />
            <span>{t.adminPanelBtn}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}

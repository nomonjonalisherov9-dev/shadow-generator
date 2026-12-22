import React from 'react';
import { StudioProvider, useStudio } from './context/StudioContext';
import Header from './components/Header';
import BoxShadowControls from './components/BoxShadowControls';
import NeumorphismControls from './components/NeumorphismControls';
import TextShadowControls from './components/TextShadowControls';
import DropShadowControls from './components/DropShadowControls';
import PreviewStage from './components/PreviewStage';
import CodeExportPanel from './components/CodeExportPanel';
import PresetsSection from './components/PresetsSection';
import BackgroundSlider from './components/BackgroundSlider';
import ImportModal from './components/ImportModal';
import AdminModal from './components/AdminModal';
import Footer from './components/Footer';
import Toast from './components/Toast';

function StudioWorkspace() {
  const { activeMode } = useStudio();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)] surface-transition">
      <Header />

      <main className="flex-1 py-5 sm:py-6">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] surface-transition p-4">
            {activeMode === 'box' && <BoxShadowControls />}
            {activeMode === 'neumorphism' && <NeumorphismControls />}
            {activeMode === 'text' && <TextShadowControls />}
            {activeMode === 'drop' && <DropShadowControls />}
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-5">
            <PreviewStage />
            <CodeExportPanel />
          </div>
        </div>

        <PresetsSection />
        <BackgroundSlider />
      </main>

      <Footer />
      <ImportModal />
      <AdminModal />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <StudioProvider>
      <StudioWorkspace />
    </StudioProvider>
  );
}

import { useCallback, useEffect, useState } from 'react';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import OverviewSection from './components/overview/OverviewSection';
import ImageLab from './components/image-lab/ImageLab';
import TypeScaleLab from './components/type-scale/TypeScaleLab';
import DesignLab from './components/design-lab/DesignLab';
import OpenFontsTab from './components/design-lab/OpenFontsTab';
import Toast from './components/shared/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [toastMessage, setToastMessage] = useState('');
  

  // Handoff state when jumping from Pairings to Fonts for Transparent PNG export
  const [fontHandoff, setFontHandoff] = useState({ query: '', color: '', seq: 0 });

  const showToast = useCallback((message) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSelectTab = useCallback((tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenFontInBrowser = useCallback(
    (fontName, colorHex) => {
      setFontHandoff((prev) => ({ query: fontName, color: colorHex || '', seq: prev.seq + 1 }));
      setActiveTab('fonts');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`Loaded ${fontName} — copy or download PNG (No BG)`);
    },
    [showToast],
  );

  return (
    <div className="app-shell">
      <Header activeTab={activeTab} onSelectTab={handleSelectTab} />
      <main className="app-main">
        {activeTab === 'overview' && (
          <OverviewSection
            onSelectTab={handleSelectTab}
            onNotify={showToast}
          />
        )}
        {activeTab === 'type-scale' && (
          <TypeScaleLab onNotify={showToast} />
        )}
        {activeTab === 'image-lab' && <ImageLab onNotify={showToast} />}
        {activeTab === 'fonts' && (
          <section aria-label="Open Fonts Browser">
            <div className="plate-header">
              <div>
                <div className="plate-eyebrow">
                  <span>03 · FONTS &amp; TRANSPARENT PNG</span>
                </div>
                <h1 className="plate-title">Fonts</h1>
              </div>
              <p className="plate-desc">
                Browse <strong>1,700+ DaFont-style &amp; display fonts</strong> — tall, wide, gothic,
                glitch, graffiti, script, pixel, and editorial. Style and copy/export crisp{' '}
                <strong>transparent PNG lettering (no background)</strong> straight into Canva.
              </p>
            </div>
            <OpenFontsTab
              key={fontHandoff.seq}
              onNotify={showToast}
              initialQuery={fontHandoff.query}
              initialTextColor={fontHandoff.color}
            />
          </section>
        )}
        {activeTab === 'design-lab' && (
          <DesignLab
            onNotify={showToast}
            onOpenFontInBrowser={handleOpenFontInBrowser}
          />
        )}
      </main>
      <Footer />
      <Toast message={toastMessage} />
    </div>
  );
}

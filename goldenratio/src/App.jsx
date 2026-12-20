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
  const [activeTab, setActiveTab] = useState('type-scale');
  const [toastMessage, setToastMessage] = useState('');

  const showToast = useCallback((message) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(''), 2200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSelectTab = useCallback((tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="app-shell">
      <Header activeTab={activeTab} onSelectTab={handleSelectTab} />
      <main className="app-main">
        {activeTab === 'overview' && <OverviewSection onSelectTab={handleSelectTab} />}
        {activeTab === 'type-scale' && <TypeScaleLab onNotify={showToast} />}
        {activeTab === 'image-lab' && <ImageLab onNotify={showToast} />}
        {activeTab === 'fonts' && (
          <section aria-label="Open Fonts Browser">
            <div className="plate-header">
              <div>
                <div className="plate-eyebrow">
                  <span>03 · FONTS</span>
                </div>
                <h1 className="plate-title">Fonts</h1>
              </div>
              <p className="plate-desc">
                Preview <strong>1,500+ free open-source fonts</strong> with your own text, save a
                PNG preview, copy CSS, or download directly from official libraries.
              </p>
            </div>
            <OpenFontsTab onNotify={showToast} />
          </section>
        )}
        {activeTab === 'design-lab' && <DesignLab onNotify={showToast} />}
      </main>
      <Footer />
      <Toast message={toastMessage} />
    </div>
  );
}

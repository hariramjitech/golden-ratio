import { useCallback, useEffect, useState } from 'react';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import OverviewSection from './components/overview/OverviewSection';
import ImageLab from './components/image-lab/ImageLab';
import TypeScaleLab from './components/type-scale/TypeScaleLab';
import PosterStudio from './components/poster-studio/PosterStudio';
import Toast from './components/shared/Toast';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [toastMessage, setToastMessage] = useState('');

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

  return (
    <div className="app-shell">
      <Header activeTab={activeTab} onSelectTab={handleSelectTab} />
      <main className="app-main">
        {activeTab === 'overview' && <OverviewSection onSelectTab={handleSelectTab} />}
        {activeTab === 'image-lab' && <ImageLab onNotify={showToast} />}
        {activeTab === 'type-scale' && <TypeScaleLab onNotify={showToast} />}
        {activeTab === 'poster-studio' && <PosterStudio onNotify={showToast} />}
        {activeTab !== 'overview' &&
          activeTab !== 'image-lab' &&
          activeTab !== 'type-scale' &&
          activeTab !== 'poster-studio' && (
            <div className="panel">
              <div className="panel__body">
                <p>Loading studio module: {activeTab}</p>
              </div>
            </div>
          )}
      </main>
      <Footer />
      <Toast message={toastMessage} />
    </div>
  );
}

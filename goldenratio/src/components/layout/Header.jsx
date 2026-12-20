const NAV_ITEMS = [
  { id: 'overview', index: 'φ', label: 'Overview' },
  { id: 'image-lab', index: '01', label: 'Image Lab' },
  { id: 'type-scale', index: '02', label: 'Type Scale' },
  { id: 'poster-studio', index: '03', label: 'Poster Studio' },
  { id: 'design-lab', index: '04', label: 'Design Lab' },
];

export default function Header({ activeTab, onSelectTab }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button
          type="button"
          className="brand-mark"
          onClick={() => onSelectTab('overview')}
          aria-label="Go to PHI Atelier overview"
        >
          <span className="brand-mark__glyph" aria-hidden="true">
            φ
          </span>
          <span className="brand-mark__text">
            <span className="brand-mark__name">PHI Atelier</span>
            <span className="brand-mark__sub">1 : 1.618033</span>
          </span>
        </button>

        <nav className="site-nav" aria-label="Primary workbench navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-tab__index">{item.index}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="header-badge" title="All tools run locally in your browser">
          <span className="header-badge__dot" aria-hidden="true" />
          <span>No login · Local</span>
        </div>
      </div>
    </header>
  );
}

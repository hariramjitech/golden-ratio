const NAV_ITEMS = [
  { id: 'overview', index: 'φ', label: 'Overview' },
  { id: 'type-scale', index: '01', label: 'Type Scale' },
  { id: 'image-lab', index: '02', label: 'Images' },
  { id: 'fonts', index: '03', label: 'Fonts' },
  { id: 'design-lab', index: '04', label: 'Colors' },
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
            <span className="brand-mark__sub">1 : 1.618</span>
          </span>
        </button>

        <nav className="site-nav" aria-label="Primary navigation">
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

        <div className="header-badge" title="No login required — runs locally in your browser">
          <span className="header-badge__dot" aria-hidden="true" />
          <span>No login</span>
        </div>
      </div>
    </header>
  );
}

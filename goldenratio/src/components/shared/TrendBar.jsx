import { Sparkles, X } from 'lucide-react';
import { DESIGN_TRENDS } from '../../constants/designTrends';

export default function TrendBar({ activeTrendId, onSelectTrend, compact = false }) {
  const active = DESIGN_TRENDS.find((t) => t.id === activeTrendId) || null;

  return (
    <div className={`trend-bar ${compact ? 'trend-bar--compact' : ''}`} aria-label="Design trend presets">
      <div className="trend-bar__label">
        <Sparkles size={13} />
        <span>Trend</span>
      </div>

      <div className="trend-bar__pills">
        {DESIGN_TRENDS.map((trend) => {
          const isActive = trend.id === activeTrendId;
          return (
            <button
              key={trend.id}
              type="button"
              className={`trend-pill ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectTrend(isActive ? null : trend.id)}
              title={`${trend.name}: ${trend.tagline}`}
            >
              <span className="trend-pill__dots" aria-hidden="true">
                <i style={{ background: trend.palette.bg }} />
                <i style={{ background: trend.palette.accent }} />
              </span>
              <span>{trend.name}</span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="trend-bar__hint">
          <span className="trend-bar__tip">{active.webTips}</span>
          <button
            type="button"
            className="trend-bar__clear"
            onClick={() => onSelectTrend(null)}
            title="Clear active trend"
            aria-label="Clear active trend"
          >
            <X size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

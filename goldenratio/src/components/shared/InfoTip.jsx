import { useState } from 'react';
import { Info } from 'lucide-react';

/**
 * Lightweight, accessible info icon with hover/focus/click explanation popover.
 * Helps users understand every control in plain English without cluttering the UI.
 */
export default function InfoTip({ text, label = 'More information' }) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="info-tip"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className="info-tip__btn"
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
      >
        <Info size={13} />
      </button>
      {open && (
        <span className="info-tip__bubble" role="tooltip">
          {text}
        </span>
      )}
    </span>
  );
}

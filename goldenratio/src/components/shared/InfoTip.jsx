import { useEffect, useState } from 'react';
import { Info } from 'lucide-react';

/**
 * Lightweight, accessible info icon with hover/focus/click explanation popover.
 * Keeps hover and pinned (click) states separate so clicking while hovering never closes it.
 */
export default function InfoTip({ text, label = 'More information' }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = pinned || hovered || focused;

  useEffect(() => {
    if (!pinned) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPinned(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pinned]);

  return (
    <span
      className="info-tip"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        className="info-tip__btn"
        aria-label={label}
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setPinned((v) => !v);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          setPinned(false);
        }}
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

import { useState, useRef, useEffect } from 'react';
import { scoreAccuracyTap } from '../../utils/scoring';
import './AccuracyTap.css';

const TOTAL_TAPS = 10;

export default function AccuracyTap({ onComplete }) {
  const [tapDots, setTapDots] = useState([]); // { id, x, y, inside } — shown on the play field
  const [done, setDone]       = useState(false);

  const areaRef   = useRef(null);
  const circleRef = useRef(null);
  // Use ref for tap array to avoid stale closure in the pointer handler
  const tapsRef   = useRef([]);

  // Prevent default touch behaviour on the play area (avoid scroll / zoom)
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const prevent = e => e.preventDefault();
    el.addEventListener('touchstart',  prevent, { passive: false });
    el.addEventListener('touchmove',   prevent, { passive: false });
    return () => {
      el.removeEventListener('touchstart',  prevent);
      el.removeEventListener('touchmove',   prevent);
    };
  }, []);

  function handlePointerDown(e) {
    if (done || tapsRef.current.length >= TOTAL_TAPS) return;
    // Only respond to primary pointer (avoid multi-touch spam)
    if (!e.isPrimary) return;

    const circleRect = circleRef.current.getBoundingClientRect();
    const areaRect   = areaRef.current.getBoundingClientRect();

    const cx = circleRect.left + circleRect.width  / 2;
    const cy = circleRect.top  + circleRect.height / 2;
    const r  = circleRect.width / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const inside = Math.sqrt(dx * dx + dy * dy) <= r;

    // Position of dot relative to play area
    const px = e.clientX - areaRect.left;
    const py = e.clientY - areaRect.top;

    const tap = { id: Date.now() + Math.random(), x: px, y: py, inside };
    tapsRef.current = [...tapsRef.current, tap];
    setTapDots(prev => [...prev, tap]);

    if (tapsRef.current.length === TOTAL_TAPS) {
      const insideCount = tapsRef.current.filter(t => t.inside).length;
      const score = scoreAccuracyTap({ inside: insideCount, total: TOTAL_TAPS });
      const pct   = Math.round((insideCount / TOTAL_TAPS) * 100);
      setDone(true);
      onComplete(score, `Hit rate: ${pct}% — ${insideCount} out of ${TOTAL_TAPS} taps hit the target`);
    }
  }

  const tapCount    = tapsRef.current.length;
  const insideCount = tapsRef.current.filter(t => t.inside).length;
  const remaining   = TOTAL_TAPS - tapCount;

  return (
    <div className="at-wrap">
      {/* Counter */}
      <div className="at-counter">
        <span className="at-counter-num">{tapCount}</span>
        <span className="at-counter-sep">/</span>
        <span className="at-counter-total">{TOTAL_TAPS}</span>
        {tapCount > 0 && (
          <span className="at-counter-hit">
            &nbsp;·&nbsp; {insideCount} hit
          </span>
        )}
      </div>

      {/* Play area — listens for all taps */}
      <div
        ref={areaRef}
        className="at-area"
        onPointerDown={handlePointerDown}
        style={{ touchAction: 'none', userSelect: 'none' }}
      >
        {/* Target circle */}
        <div
          ref={circleRef}
          className={`at-circle ${done ? 'at-circle--done' : ''}`}
        >
          {!done && remaining > 0 && (
            <span className="at-circle-label">{remaining}</span>
          )}
          {done && <span className="at-circle-label">✓</span>}
        </div>

        {/* Tap dot markers */}
        {tapDots.map(dot => (
          <div
            key={dot.id}
            className={`at-dot ${dot.inside ? 'at-dot--in' : 'at-dot--out'}`}
            style={{ left: dot.x, top: dot.y }}
          />
        ))}
      </div>

      {/* Status text */}
      {!done && tapCount === 0 && (
        <p className="at-hint">Tap anywhere — aim for the circle</p>
      )}
      {done && (
        <p className="at-done-msg fade-in">
          {insideCount}/{TOTAL_TAPS} taps inside — press <strong>Next</strong> to continue
        </p>
      )}
    </div>
  );
}

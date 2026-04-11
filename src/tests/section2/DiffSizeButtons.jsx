import { useState, useRef } from 'react';
import { scoreDiffSizeButtons } from '../../utils/scoring';
import './DiffSizeButtons.css';

const BUTTONS = [
  { id: 'xl', label: 'XL',  size: 120, emoji: '🟦' },
  { id: 'lg', label: 'L',   size: 90,  emoji: '🟩' },
  { id: 'md', label: 'M',   size: 68,  emoji: '🟨' },
  { id: 'sm', label: 'S',   size: 50,  emoji: '🟥' },
];

export default function DiffSizeButtons({ onComplete }) {
  const [tapped,  setTapped]  = useState(new Set()); // IDs of successfully tapped buttons
  const [misses,  setMisses]  = useState(0);
  const [phase,   setPhase]   = useState('active'); // 'active' | 'done'
  const doneRef = useRef(false);

  function handleButtonTap(id) {
    if (doneRef.current || tapped.has(id)) return;
    const newTapped = new Set([...tapped, id]);
    setTapped(newTapped);

    if (newTapped.size >= BUTTONS.length) {
      doneRef.current = true;
      setPhase('done');
      const score = scoreDiffSizeButtons(newTapped.size, misses);
      const note  = `Tapped all ${BUTTONS.length} buttons (${misses} mis-tap${misses !== 1 ? 's' : ''})`;
      onComplete(score, note);
    }
  }

  function handleMiss(e) {
    // Tap on the container — not on any button
    if (e.target === e.currentTarget) {
      setMisses(m => m + 1);
    }
  }

  if (phase === 'done') {
    return (
      <div className="fade-in dsb-done">
        <span style={{ fontSize: '2.5rem' }}>✅</span>
        <p>All buttons tapped — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div className="dsb-wrap">
      <p className="dsb-hint">
        Tap each button once.{' '}
        <span style={{ color: 'var(--text-muted)' }}>
          {tapped.size} of {BUTTONS.length} done
        </span>
      </p>

      <div className="dsb-area" onClick={handleMiss}>
        {BUTTONS.map(btn => {
          const done = tapped.has(btn.id);
          return (
            <button
              key={btn.id}
              className={`dsb-btn ${done ? 'dsb-btn--done' : ''}`}
              style={{ width: btn.size, height: btn.size, fontSize: btn.size * 0.35 }}
              onClick={e => { e.stopPropagation(); handleButtonTap(btn.id); }}
              disabled={done}
              aria-label={`${btn.label} button`}
            >
              {done ? '✓' : btn.emoji}
            </button>
          );
        })}
      </div>

      {misses > 0 && (
        <p className="dsb-misses fade-in">
          {misses} mis-tap{misses !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}

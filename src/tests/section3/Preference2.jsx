import { useState, useRef } from 'react';
import { scorePreference2 } from '../../utils/scoring';

const PAIRS = [
  ['🍎', '🍊'],
  ['⚽', '🎸'],
  ['🚗', '🚀'],
  ['🍕', '🍔'],
  ['🐶', '🐱'],
];

export default function Preference2({ onComplete }) {
  const [roundIdx,   setRoundIdx]   = useState(0);
  const [selected,   setSelected]   = useState(null);
  const [completed,  setCompleted]  = useState(0);
  const timerRef  = useRef(null);
  const doneRef   = useRef(false);

  function handlePick(emoji) {
    if (selected || doneRef.current) return;
    setSelected(emoji);
    const newCompleted = completed + 1;

    timerRef.current = setTimeout(() => {
      if (newCompleted >= PAIRS.length) {
        doneRef.current = true;
        const score = scorePreference2(newCompleted);
        onComplete(score, `Completed all ${PAIRS.length} preference rounds`);
      } else {
        setCompleted(newCompleted);
        setRoundIdx(roundIdx + 1);
        setSelected(null);
      }
    }, 600);
  }

  const pair = PAIRS[roundIdx];

  if (doneRef.current) {
    return (
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>All done — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', width: '100%' }}>

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: '.5rem' }}>
        {PAIRS.map((_, i) => (
          <div key={i} style={{
            width: 10, height: 10, borderRadius: '50%',
            background: i < completed ? 'var(--success)' : i === roundIdx ? 'var(--accent)' : 'var(--border)',
            transition: 'background .3s',
          }} />
        ))}
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>
        Round {roundIdx + 1} of {PAIRS.length}
      </p>

      {/* Two options */}
      <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
        {pair.map(emoji => {
          const isSel = selected === emoji;
          return (
            <button
              key={emoji}
              onClick={() => handlePick(emoji)}
              disabled={!!selected}
              style={{
                width: 120, height: 120,
                fontSize: '3.5rem',
                border: `3px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)',
                background: isSel ? 'var(--accent-light)' : 'var(--surface)',
                cursor: selected ? 'default' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: isSel ? '0 0 0 4px rgba(79,70,229,.2)' : 'var(--shadow-sm)',
                transition: 'all .15s',
                userSelect: 'none',
                opacity: selected && !isSel ? 0.35 : 1,
              }}
            >
              {emoji}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { useState, useRef } from 'react';
import { scorePreference4 } from '../../utils/scoring';

const ROUNDS = [
  ['🍎', '🍊', '🍇', '🍓'],
  ['⚽', '🎸', '🎮', '🎯'],
  ['🚗', '🚀', '🚂', '🚁'],
  ['🍕', '🍔', '🌮', '🍜'],
  ['🐶', '🐱', '🦁', '🐼'],
];

// Pairs from Test 3.3 for consistency bonus check
const PAIRS_3_3 = [
  ['🍎', '🍊'],
  ['⚽', '🎸'],
  ['🚗', '🚀'],
  ['🍕', '🍔'],
  ['🐶', '🐱'],
];

export default function Preference4({ onComplete }) {
  const [roundIdx,   setRoundIdx]   = useState(0);
  const [selected,   setSelected]   = useState(null);
  const [completed,  setCompleted]  = useState(0);
  const pickHistoryRef = useRef([]); // store picks for consistency check
  const timerRef  = useRef(null);
  const doneRef   = useRef(false);

  function handlePick(emoji) {
    if (selected || doneRef.current) return;
    setSelected(emoji);
    pickHistoryRef.current.push(emoji);
    const newCompleted = completed + 1;

    timerRef.current = setTimeout(() => {
      if (newCompleted >= ROUNDS.length) {
        doneRef.current = true;
        // Check consistency: compare picks with 3.3 pairs
        // If the 4-option pick is one of the 2-option pair members from the same round, it's consistent
        const picks = pickHistoryRef.current;
        let consistent = 0;
        PAIRS_3_3.forEach(([a, b], i) => {
          if (picks[i] === a || picks[i] === b) consistent++;
        });
        const consistentWith3 = consistent >= 3;

        const score = scorePreference4({ completedRounds: newCompleted, consistentWith3 });
        const note  = consistentWith3
          ? `Completed all ${ROUNDS.length} rounds — picks consistent with 2-option test`
          : `Completed all ${ROUNDS.length} rounds`;
        onComplete(score, note);
      } else {
        setCompleted(newCompleted);
        setRoundIdx(roundIdx + 1);
        setSelected(null);
      }
    }, 600);
  }

  const options = ROUNDS[roundIdx];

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
        {ROUNDS.map((_, i) => (
          <div key={i} style={{
            width: 10, height: 10, borderRadius: '50%',
            background: i < completed ? 'var(--success)' : i === roundIdx ? 'var(--accent)' : 'var(--border)',
            transition: 'background .3s',
          }} />
        ))}
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>
        Round {roundIdx + 1} of {ROUNDS.length}
      </p>

      {/* 2×2 grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1rem',
        width: '100%',
        maxWidth: 280,
      }}>
        {options.map(emoji => {
          const isSel = selected === emoji;
          return (
            <button
              key={emoji}
              onClick={() => handlePick(emoji)}
              disabled={!!selected}
              style={{
                height: 110,
                fontSize: '3.2rem',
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

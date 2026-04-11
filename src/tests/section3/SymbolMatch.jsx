import { useState, useRef } from 'react';
import { scoreSymbolMatch } from '../../utils/scoring';

// Each pair: [cue, correct match]
const PAIRS = [
  ['🍞', '🧈'],
  ['☕', '🥛'],
  ['🎸', '🎵'],
  ['🐟', '🌊'],
  ['🔑', '🚪'],
];

// Pool of all pair members for distractors
const ALL_EMOJIS = PAIRS.flat();

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRounds() {
  const shuffledPairs = shuffle(PAIRS);
  return shuffledPairs.map(([cue, correct]) => {
    const pool = ALL_EMOJIS.filter(e => e !== cue && e !== correct);
    const distractors = shuffle(pool).slice(0, 3);
    return { cue, correct, options: shuffle([correct, ...distractors]) };
  });
}

export default function SymbolMatch({ onComplete }) {
  const [rounds]      = useState(buildRounds);
  const [roundIdx,    setRoundIdx]    = useState(0);
  const [topLocked,   setTopLocked]   = useState(false);  // cue acknowledged
  const [picked,      setPicked]      = useState(null);   // bottom option tapped
  const [flash,       setFlash]       = useState(null);   // 'correct' | 'wrong'
  const correctRef    = useRef(0);
  const attemptedRef  = useRef(0);
  const timerRef      = useRef(null);
  const doneRef       = useRef(false);

  const round = rounds[roundIdx];

  function advanceOrFinish() {
    const next = roundIdx + 1;
    if (next >= rounds.length) {
      doneRef.current = true;
      const score = scoreSymbolMatch({ correct: correctRef.current, attempted: attemptedRef.current });
      onComplete(score, `Matched ${correctRef.current} of ${rounds.length} pairs correctly`);
    } else {
      setRoundIdx(next);
      setTopLocked(false);
      setPicked(null);
      setFlash(null);
    }
  }

  function handleTopTap() {
    if (flash || doneRef.current) return;
    if (!topLocked) setTopLocked(true);
  }

  function handleBottomTap(option) {
    if (flash || doneRef.current) return;
    // Either top already locked OR auto-lock top now (since only 1 top item)
    if (!topLocked) setTopLocked(true);
    setPicked(option);
    attemptedRef.current += 1;
    const isCorrect = option === round.correct;
    if (isCorrect) correctRef.current += 1;
    setFlash(isCorrect ? 'correct' : 'wrong');

    timerRef.current = setTimeout(() => {
      clearTimeout(timerRef.current);
      advanceOrFinish();
    }, 900);
  }

  if (doneRef.current && roundIdx >= rounds.length) {
    return (
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>All pairs done — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', width: '100%' }}>

      {/* Round progress */}
      <div style={{ display: 'flex', gap: '.5rem' }}>
        {rounds.map((_, i) => (
          <div key={i} style={{
            width: 10, height: 10, borderRadius: '50%',
            background: i < roundIdx ? 'var(--success)' : i === roundIdx ? 'var(--accent)' : 'var(--border)',
            transition: 'background .3s',
          }} />
        ))}
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>
        Pair {roundIdx + 1} of {rounds.length}
      </p>

      {/* Top row — cue item */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={handleTopTap}
          style={{
            width: 88, height: 88,
            fontSize: '3rem',
            border: `3px solid ${topLocked ? 'var(--accent)' : 'var(--border)'}`,
            borderRadius: 'var(--radius)',
            background: topLocked ? 'var(--accent-light)' : 'var(--surface)',
            cursor: topLocked ? 'default' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: topLocked ? '0 0 0 3px rgba(79,70,229,.15)' : 'var(--shadow-sm)',
            transition: 'all .2s',
            userSelect: 'none',
          }}
        >
          {round.cue}
        </button>
      </div>

      {/* Divider */}
      <div style={{ color: 'var(--text-muted)', fontSize: '.8rem', fontWeight: 600, letterSpacing: '.05em' }}>
        ↓ MATCH ↓
      </div>

      {/* Bottom row — 4 options */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {round.options.map(option => {
          const isSel     = picked === option;
          const isCorrect = isSel && option === round.correct;
          const isWrong   = isSel && option !== round.correct;
          const active    = topLocked && !flash;
          return (
            <button
              key={option}
              onClick={() => handleBottomTap(option)}
              disabled={!!flash || doneRef.current}
              style={{
                width: 80, height: 80,
                fontSize: '2.6rem',
                border: `3px solid ${
                  isCorrect ? 'var(--success)'
                  : isWrong  ? 'var(--danger)'
                  : active   ? 'var(--accent)'
                  : 'var(--border)'
                }`,
                borderRadius: 'var(--radius)',
                background: isCorrect ? '#dcfce7' : isWrong ? '#fee2e2' : active ? 'var(--accent-light)' : 'var(--surface)',
                cursor: active ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all .15s',
                userSelect: 'none',
                opacity: flash && !isSel ? 0.45 : 1,
              }}
            >
              {option}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {flash && (
        <div className="fade-in" style={{
          padding: '.5rem 1.5rem',
          borderRadius: 'var(--radius)',
          background: flash === 'correct' ? '#dcfce7' : '#fee2e2',
          color: flash === 'correct' ? 'var(--success)' : 'var(--danger)',
          fontWeight: 600,
        }}>
          {flash === 'correct' ? '✅ Match!' : '❌ Not quite'}
        </div>
      )}
    </div>
  );
}

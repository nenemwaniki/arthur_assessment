import { useState, useEffect, useRef } from 'react';
import { scoreImageRecall } from '../../utils/scoring';

const EMOJI_SET = ['🐶', '🍎', '🚗', '⚽', '🎸', '🍕', '🦁', '🚀', '🌟', '🎯'];
const SHOW_MS   = 3000;
const PAUSE_MS  = 5000;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function ImageRecall({ onComplete }) {
  const [target]  = useState(() => EMOJI_SET[Math.floor(Math.random() * EMOJI_SET.length)]);
  const [choices] = useState(() => {
    const others = EMOJI_SET.filter(e => e !== target);
    return shuffle([target, ...shuffle(others).slice(0, 4)]);
  });

  // phase: 'show' | 'pause' | 'pick' | 'done'
  const [phase,     setPhase]     = useState('show');
  const [countdown, setCountdown] = useState(PAUSE_MS / 1000);
  const [attempts,  setAttempts]  = useState(0);
  const [selected,  setSelected]  = useState(null); // last tapped
  const [correct,   setCorrect]   = useState(false);
  const timerRef = useRef(null);
  const doneRef  = useRef(false);

  useEffect(() => {
    if (phase === 'show') {
      timerRef.current = setTimeout(() => setPhase('pause'), SHOW_MS);
      return () => clearTimeout(timerRef.current);
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== 'pause') return;
    let remaining = PAUSE_MS / 1000;
    const iv = setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(iv);
        setPhase('pick');
      }
    }, 1000);
    return () => clearInterval(iv);
  }, [phase]);

  function handlePick(emoji) {
    if (phase !== 'pick' || doneRef.current) return;
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    setSelected(emoji);

    if (emoji === target) {
      doneRef.current = true;
      setCorrect(true);
      timerRef.current = setTimeout(() => {
        setPhase('done');
        const score = scoreImageRecall({ correct: true, attempts: newAttempts });
        onComplete(score, `Correct${newAttempts > 1 ? ' on second attempt' : ' first time'}`);
      }, 900);
    } else if (newAttempts >= 2) {
      doneRef.current = true;
      timerRef.current = setTimeout(() => {
        setPhase('done');
        onComplete(0, 'Did not identify the correct image');
      }, 900);
    }
    // first wrong attempt: let Arthur try once more (selected highlights red briefly)
  }

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', width: '100%' }}>

      {/* ── Show phase ── */}
      {phase === 'show' && (
        <div className="fade-in" style={{ textAlign: 'center' }}>
          <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Look carefully — remember this:
          </p>
          <div style={{ fontSize: '6rem', lineHeight: 1, userSelect: 'none' }}>{target}</div>
        </div>
      )}

      {/* ── Pause phase ── */}
      {phase === 'pause' && (
        <div className="fade-in" style={{ textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80,
            borderRadius: '50%',
            background: 'var(--accent-light)',
            border: '3px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto',
            fontSize: '2rem', fontWeight: 700, color: 'var(--accent)',
          }}>
            {countdown}
          </div>
          <p style={{ marginTop: '.75rem', color: 'var(--text-muted)', fontSize: '.9rem' }}>
            Hold on…
          </p>
        </div>
      )}

      {/* ── Pick phase ── */}
      {phase === 'pick' && (
        <div className="fade-in" style={{ width: '100%' }}>
          <p style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
            Which one did you see?
          </p>
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '1rem',
            justifyContent: 'center',
          }}>
            {choices.map(emoji => {
              const isSel     = selected === emoji;
              const isCorrect = isSel && emoji === target;
              const isWrong   = isSel && emoji !== target;
              return (
                <button
                  key={emoji}
                  onClick={() => handlePick(emoji)}
                  disabled={correct || doneRef.current}
                  style={{
                    width: 88, height: 88,
                    fontSize: '2.8rem',
                    border: `3px solid ${isCorrect ? 'var(--success)' : isWrong ? 'var(--danger)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    background: isCorrect ? '#dcfce7' : isWrong ? '#fee2e2' : 'var(--surface)',
                    cursor: 'pointer',
                    transition: 'all .15s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: isSel ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                    userSelect: 'none',
                  }}
                >
                  {emoji}
                </button>
              );
            })}
          </div>
          {attempts === 1 && !correct && (
            <p className="fade-in" style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--warning)', fontSize: '.9rem' }}>
              Not quite — try once more.
            </p>
          )}
        </div>
      )}

      {/* ── Done phase ── */}
      {phase === 'done' && (
        <div className="fade-in" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '.5rem' }}>{correct ? '✅' : '❌'}</div>
          <p style={{ color: 'var(--text-secondary)' }}>
            {correct ? 'Well done!' : `The answer was ${target}`}
          </p>
          <p style={{ marginTop: '.5rem', color: 'var(--text-muted)', fontSize: '.85rem' }}>
            Press <strong>Next</strong> to continue.
          </p>
        </div>
      )}
    </div>
  );
}

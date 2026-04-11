import { useState, useRef, useEffect } from 'react';
import { scoreScrollFind } from '../../utils/scoring';
import './ScrollFind.css';

// Pool of emojis for the scroll list (not including the target)
const EMOJI_POOL = [
  '🌈','⭐','🌙','🔥','💧','🍀','🎈','🎀','🎁','🏆',
  '🎵','📚','💡','🔑','🎲','🌺','🐸','🦋','🍦','🏖️',
  '🎠','🌍','🦄','🎪','🎭','🍩','🎯','🚂','🏝️','🌸',
  '🦊','🐬','🌵','🎡','🎢',
];

const TARGET_EMOJIS = ['⚽', '🚗', '🍎', '🌟', '🐶'];

function buildList(target) {
  // Place target near the far end (position 22-27 in a 30-item list)
  const targetPos = 22 + Math.floor(Math.random() * 5);
  const pool = [...EMOJI_POOL].filter(e => e !== target);
  // Shuffle pool
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const list = pool.slice(0, 29);
  list.splice(targetPos, 0, target);
  return list;
}

export default function ScrollFind({ onComplete }) {
  const [target]   = useState(() => TARGET_EMOJIS[Math.floor(Math.random() * TARGET_EMOJIS.length)]);
  const [emojiList] = useState(() => buildList(target));
  const [phase,    setPhase]    = useState('active'); // 'active' | 'done'
  const startTimeRef = useRef(null);
  const doneRef      = useRef(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  function handleTap(emoji) {
    if (doneRef.current) return;
    if (emoji !== target) return; // only the target advances the test

    doneRef.current = true;
    setPhase('done');

    const elapsed = Date.now() - startTimeRef.current;
    const secs    = (elapsed / 1000).toFixed(1);

    const score = scoreScrollFind({ completed: true, timeMs: elapsed });
    onComplete(score, `Found target in ${secs}s`);
  }

  if (phase === 'done') {
    return (
      <div className="fade-in sf-done">
        <span style={{ fontSize: '2.5rem' }}>✅</span>
        <p>Found it! — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div className="sf-wrap">
      {/* Target display */}
      <div className="sf-target-area">
        <p className="sf-label">Find this:</p>
        <div className="sf-target-emoji">{target}</div>
      </div>

      <p className="sf-hint">Scroll right to find it, then tap it</p>

      {/* Scrollable row */}
      <div className="sf-scroll-container">
        {emojiList.map((emoji, i) => (
          <button
            key={i}
            className={`sf-emoji-btn ${emoji === target ? 'sf-emoji-btn--target' : ''}`}
            onClick={() => handleTap(emoji)}
            type="button"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

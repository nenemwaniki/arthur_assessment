import { useState, useRef } from 'react';
import { scoreVerbNoun } from '../../utils/scoring';

const VERBS = ['Eat', 'Drink', 'Go'];

// Correct pairs
const VERB_NOUN = { Eat: 'Chocolate', Drink: 'Juice', Go: 'Mall' };

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function VerbNoun({ onComplete }) {
  const [nouns]    = useState(() => shuffle(['Mall', 'Juice', 'Chocolate']));

  // Track which words are used (matched)
  const [usedVerbs, setUsedVerbs] = useState(new Set());
  const [usedNouns, setUsedNouns] = useState(new Set());

  // Current group in progress
  const [pendingVerb, setPendingVerb] = useState(null); // index in VERBS
  const [pendingNoun, setPendingNoun] = useState(null); // index in nouns
  const [lockedRow,   setLockedRow]   = useState(null); // 'verb' | 'noun'
  const [flash,       setFlash]       = useState(null); // null | { verbIdx, nounIdx, correct }

  const correctRef = useRef(0);
  const timerRef   = useRef(null);
  const doneRef    = useRef(false);

  function checkAndAdvance(vIdx, nIdx) {
    const verb = VERBS[vIdx];
    const noun = nouns[nIdx];
    const correct = VERB_NOUN[verb] === noun;
    if (correct) correctRef.current += 1;

    setFlash({ verbIdx: vIdx, nounIdx: nIdx, correct });

    timerRef.current = setTimeout(() => {
      const newUsedVerbs = new Set([...usedVerbs, vIdx]);
      const newUsedNouns = new Set([...usedNouns, nIdx]);
      setUsedVerbs(newUsedVerbs);
      setUsedNouns(newUsedNouns);
      setPendingVerb(null);
      setPendingNoun(null);
      setLockedRow(null);
      setFlash(null);

      if (newUsedVerbs.size >= VERBS.length) {
        doneRef.current = true;
        const score = scoreVerbNoun(correctRef.current);
        onComplete(score, `${correctRef.current} of 3 pairs matched correctly`);
      }
    }, 900);
  }

  function handleVerbTap(idx) {
    if (flash || doneRef.current) return;
    if (usedVerbs.has(idx)) return;
    if (pendingVerb !== null) return; // already picked a verb this group

    setPendingVerb(idx);

    if (lockedRow === null) {
      setLockedRow('verb');
    } else if (lockedRow === 'noun' && pendingNoun !== null) {
      // noun was picked first, now verb completes the pair
      checkAndAdvance(idx, pendingNoun);
    }
  }

  function handleNounTap(idx) {
    if (flash || doneRef.current) return;
    if (usedNouns.has(idx)) return;
    if (pendingNoun !== null) return; // already picked a noun this group

    setPendingNoun(idx);

    if (lockedRow === null) {
      setLockedRow('noun');
    } else if (lockedRow === 'verb' && pendingVerb !== null) {
      // verb was picked first, now noun completes the pair
      checkAndAdvance(pendingVerb, idx);
    }
  }

  function wordStyle(isPending, isUsed, isActive, isFlashCorrect, isFlashWrong) {
    let bg      = 'var(--surface)';
    let border  = 'var(--border)';
    let opacity = 1;
    let cursor  = 'pointer';

    if (isUsed) {
      bg = '#f8fafc'; border = 'var(--border)'; opacity = 0.35; cursor = 'default';
    } else if (isFlashCorrect) {
      bg = '#dcfce7'; border = 'var(--success)';
    } else if (isFlashWrong) {
      bg = '#fee2e2'; border = 'var(--danger)';
    } else if (isPending) {
      bg = 'var(--accent-light)'; border = 'var(--accent)';
    } else if (!isActive) {
      opacity = 0.55; cursor = 'default';
    }

    return {
      padding: '.6rem 1.2rem',
      minWidth: 100,
      height: 56,
      border: `2px solid ${border}`,
      borderRadius: 'var(--radius)',
      background: bg,
      opacity,
      cursor,
      fontFamily: 'var(--font)',
      fontSize: '1.05rem',
      fontWeight: 600,
      color: 'var(--text-primary)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all .15s',
      userSelect: 'none',
    };
  }

  const verbRowActive = lockedRow === null || lockedRow === 'verb';
  const nounRowActive = lockedRow === null || lockedRow === 'noun';

  if (doneRef.current) {
    return (
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>All pairs matched — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', width: '100%' }}>

      <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>
        Matched: {usedVerbs.size} of {VERBS.length}
      </p>

      {/* Verb row */}
      <div>
        <p style={{ fontSize: '.75rem', fontWeight: 600, letterSpacing: '.06em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '.5rem', textAlign: 'center' }}>
          Action
        </p>
        <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {VERBS.map((verb, idx) => {
            const isPending = pendingVerb === idx;
            const isUsed    = usedVerbs.has(idx);
            const isFlashCorrect = flash?.verbIdx === idx && flash.correct;
            const isFlashWrong   = flash?.verbIdx === idx && !flash.correct;
            return (
              <button
                key={verb}
                onClick={() => handleVerbTap(idx)}
                disabled={isUsed || !!flash || !verbRowActive}
                style={wordStyle(isPending, isUsed, verbRowActive, isFlashCorrect, isFlashWrong)}
              >
                {verb}
              </button>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div style={{ color: 'var(--text-muted)', fontSize: '.8rem', fontWeight: 600, letterSpacing: '.05em' }}>
        ↕ PAIR ↕
      </div>

      {/* Noun row */}
      <div>
        <p style={{ fontSize: '.75rem', fontWeight: 600, letterSpacing: '.06em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '.5rem', textAlign: 'center' }}>
          Thing
        </p>
        <div style={{ display: 'flex', gap: '.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          {nouns.map((noun, idx) => {
            const isPending = pendingNoun === idx;
            const isUsed    = usedNouns.has(idx);
            const isFlashCorrect = flash?.nounIdx === idx && flash.correct;
            const isFlashWrong   = flash?.nounIdx === idx && !flash.correct;
            return (
              <button
                key={noun}
                onClick={() => handleNounTap(idx)}
                disabled={isUsed || !!flash || !nounRowActive}
                style={wordStyle(isPending, isUsed, nounRowActive, isFlashCorrect, isFlashWrong)}
              >
                {noun}
              </button>
            );
          })}
        </div>
      </div>

      {/* Flash message */}
      {flash && (
        <div className="fade-in" style={{
          padding: '.5rem 1.5rem',
          borderRadius: 'var(--radius)',
          background: flash.correct ? '#dcfce7' : '#fee2e2',
          color: flash.correct ? 'var(--success)' : 'var(--danger)',
          fontWeight: 600, fontSize: '.95rem',
        }}>
          {flash.correct ? '✅ Correct pair!' : `❌ ${VERBS[flash.verbIdx]} goes with ${VERB_NOUN[VERBS[flash.verbIdx]]}`}
        </div>
      )}
    </div>
  );
}

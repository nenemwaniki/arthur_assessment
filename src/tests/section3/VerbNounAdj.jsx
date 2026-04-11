import { useState, useRef } from 'react';
import { scoreVerbNounAdj } from '../../utils/scoring';

const VERBS = ['Eat', 'Drink', 'Go'];

// Correct triples
const GROUPS = {
  Eat:   { adj: 'Sweet', noun: 'Chocolate' },
  Drink: { adj: 'Cold',  noun: 'Juice'     },
  Go:    { adj: 'Big',   noun: 'Mall'       },
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function VerbNounAdj({ onComplete }) {
  const [adjs]  = useState(() => shuffle(['Cold', 'Sweet', 'Big']));
  const [nouns] = useState(() => shuffle(['Mall', 'Juice', 'Chocolate']));

  const rows = [
    { id: 'verb', label: 'Action',      words: VERBS },
    { id: 'adj',  label: 'Describing',  words: adjs  },
    { id: 'noun', label: 'Thing',       words: nouns },
  ];

  // Track which word indices (per row) have been used in completed groups
  const [used, setUsed] = useState({ verb: new Set(), adj: new Set(), noun: new Set() });

  // Current group in progress: picks[rowId] = wordIndex | null
  const [picks, setPicks] = useState({ verb: null, adj: null, noun: null });
  // Which rows have been locked (tapped) for the current group
  const [locked, setLocked] = useState(new Set());
  const [flash,  setFlash]  = useState(null); // null | { picks, results } where results = { verb, adj, noun }

  const completedRef = useRef([]); // array of { verbOk, nounOk, adjOk }
  const timerRef     = useRef(null);
  const doneRef      = useRef(false);

  function checkGroup(finalPicks, finalLocked) {
    if (finalLocked.size < 3) return;

    const verbWord = VERBS[finalPicks.verb];
    const adjWord  = adjs[finalPicks.adj];
    const nounWord = nouns[finalPicks.noun];

    const expected = GROUPS[verbWord];
    const verbOk = !!expected; // verb is always valid (it's in our set)
    const adjOk  = expected?.adj  === adjWord;
    const nounOk = expected?.noun === nounWord;

    completedRef.current.push({ verbOk: true, adjOk, nounOk });

    setFlash({ picks: finalPicks, results: { verb: verbOk, adj: adjOk, noun: nounOk } });

    timerRef.current = setTimeout(() => {
      const newUsed = {
        verb: new Set([...used.verb, finalPicks.verb]),
        adj:  new Set([...used.adj,  finalPicks.adj]),
        noun: new Set([...used.noun, finalPicks.noun]),
      };
      setUsed(newUsed);
      setPicks({ verb: null, adj: null, noun: null });
      setLocked(new Set());
      setFlash(null);

      if (newUsed.verb.size >= VERBS.length) {
        doneRef.current = true;
        const score = scoreVerbNounAdj(completedRef.current);
        const fullCorrect = completedRef.current.filter(g => g.adjOk && g.nounOk).length;
        onComplete(score, `${fullCorrect} of 3 groups fully correct`);
      }
    }, 1200);
  }

  function handleWordTap(rowId, wordIdx) {
    if (flash || doneRef.current) return;
    if (used[rowId].has(wordIdx)) return;
    if (locked.has(rowId)) return; // already picked from this row for current group

    const newPicks  = { ...picks,  [rowId]: wordIdx };
    const newLocked = new Set([...locked, rowId]);

    setPicks(newPicks);
    setLocked(newLocked);

    if (newLocked.size === 3) {
      checkGroup(newPicks, newLocked);
    }
  }

  function wordStyle(rowId, wordIdx) {
    const isUsed    = used[rowId].has(wordIdx);
    const isPending = locked.has(rowId) && picks[rowId] === wordIdx;
    const isActive  = !locked.has(rowId);

    // Flash colouring
    let flashColor = null;
    if (flash && flash.picks[rowId] === wordIdx) {
      flashColor = flash.results[rowId] ? 'correct' : 'wrong';
    }

    let bg     = 'var(--surface)';
    let border = 'var(--border)';
    let opacity = 1;
    let cursor  = 'pointer';

    if (isUsed) {
      opacity = 0.3; cursor = 'default';
    } else if (flashColor === 'correct') {
      bg = '#dcfce7'; border = 'var(--success)';
    } else if (flashColor === 'wrong') {
      bg = '#fee2e2'; border = 'var(--danger)';
    } else if (isPending) {
      bg = 'var(--accent-light)'; border = 'var(--accent)';
    } else if (!isActive) {
      opacity = 0.5; cursor = 'default';
    }

    return {
      padding: '.55rem 1rem',
      minWidth: 88,
      height: 52,
      border: `2px solid ${border}`,
      borderRadius: 'var(--radius)',
      background: bg,
      opacity,
      cursor,
      fontFamily: 'var(--font)',
      fontSize: '1rem',
      fontWeight: 600,
      color: 'var(--text-primary)',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all .15s',
      userSelect: 'none',
    };
  }

  if (doneRef.current) {
    return (
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>All groups matched — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', width: '100%' }}>

      <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>
        Groups matched: {completedRef.current.length} of {VERBS.length}
      </p>

      {rows.map((row, rowI) => (
        <div key={row.id} style={{ width: '100%' }}>
          <p style={{
            fontSize: '.72rem', fontWeight: 600, letterSpacing: '.06em',
            color: 'var(--text-muted)', textTransform: 'uppercase',
            marginBottom: '.5rem', textAlign: 'center',
          }}>
            {row.label}
          </p>
          <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {row.words.map((word, wIdx) => (
              <button
                key={word}
                onClick={() => handleWordTap(row.id, wIdx)}
                disabled={used[row.id].has(wIdx) || !!flash || locked.has(row.id)}
                style={wordStyle(row.id, wIdx)}
              >
                {word}
              </button>
            ))}
          </div>
          {rowI < rows.length - 1 && (
            <div style={{ textAlign: 'center', color: 'var(--border)', fontSize: '1rem', marginTop: '.75rem' }}>
              ↕
            </div>
          )}
        </div>
      ))}

      {/* Flash message */}
      {flash && (
        <div className="fade-in" style={{ textAlign: 'center' }}>
          {Object.entries(flash.results).map(([rowId, ok]) => (
            <span key={rowId} style={{
              display: 'inline-block',
              margin: '.2rem .3rem',
              padding: '.2rem .6rem',
              borderRadius: 99,
              background: ok ? '#dcfce7' : '#fee2e2',
              color: ok ? 'var(--success)' : 'var(--danger)',
              fontSize: '.8rem', fontWeight: 600,
            }}>
              {ok ? '✅' : '❌'} {rows.find(r => r.id === rowId)?.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

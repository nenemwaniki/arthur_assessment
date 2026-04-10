import { useState, useRef, useEffect } from 'react';
import { scoreScrollTest } from '../../utils/scoring';
import './ScrollTest.css';

const PART_TIMEOUT_MS = 30000;

const H_ITEMS = ['⚽','🏀','🏈','⚾','🎾','🏐','🏉','🎱','🏓','🏸','🥊','🥋','🎯','🛹','🎮','🎸','🚗','🏎️','🚀','🚂'];
const V_ITEMS = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🦆','🦉','🐺'];
const TARGET  = '🏁';

export default function ScrollTest({ onComplete }) {
  const [part, setPart]           = useState(1);
  const [hResult, setHResult]     = useState(null);
  const [transition, setTransition] = useState(false);

  // Refs used inside timer callbacks so we never chase stale closures
  const startRef      = useRef(null);
  const reachedRef    = useRef(false);
  const maxScrollRef  = useRef(0);
  const hResultRef    = useRef(null);    // mirrors hResult state for use in callbacks
  const onCompleteRef = useRef(onComplete);

  // Keep onCompleteRef current on every render
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);
  // Mirror hResult into ref
  useEffect(() => { hResultRef.current = hResult; }, [hResult]);

  // ── Per-part timer: reset guards, record start time, fire timeout ─────────
  useEffect(() => {
    reachedRef.current   = false;
    maxScrollRef.current = 0;
    startRef.current     = Date.now();

    const tid = setTimeout(() => {
      if (reachedRef.current) return;
      reachedRef.current = true;
      const timeMs   = Date.now() - startRef.current;
      const progress = maxScrollRef.current;
      finishPart(part, false, timeMs, progress);
    }, PART_TIMEOUT_MS);

    return () => clearTimeout(tid);
    // finishPart reads only refs / state-setters — safe to list `part` only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part]);

  // ── Part completion ───────────────────────────────────────────────────────
  function finishPart(partNum, reached, timeMs, progress) {
    if (partNum === 1) {
      const result = { reached, timeMs, progress };
      setHResult(result);
      hResultRef.current = result;          // update ref immediately (no render lag)
      setTransition(true);
      setTimeout(() => {
        setTransition(false);
        setPart(2);
      }, 1800);
    } else {
      const hRes = hResultRef.current;
      const vRes = { reached, timeMs, progress };
      const score = scoreScrollTest({
        hReached:  hRes.reached,
        hTime:     hRes.timeMs / 1000,
        hProgress: hRes.progress,
        vReached:  vRes.reached,
        vTime:     vRes.timeMs / 1000,
        vProgress: vRes.progress,
      });
      const fmt  = (ms, ok) => ok ? `reached in ${(ms / 1000).toFixed(1)}s` : 'not reached';
      const note = `Horizontal: ${fmt(hRes.timeMs, hRes.reached)} · Vertical: ${fmt(vRes.timeMs, vRes.reached)}`;
      onCompleteRef.current(score, note);
    }
  }

  // ── Scroll handlers ───────────────────────────────────────────────────────
  function handleHScroll(e) {
    const el       = e.currentTarget;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const progress  = maxScroll > 0 ? el.scrollLeft / maxScroll : 0;
    maxScrollRef.current = Math.max(maxScrollRef.current, progress);
    if (!reachedRef.current && el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
      reachedRef.current = true;
      finishPart(1, true, Date.now() - startRef.current, 1);
    }
  }

  function handleVScroll(e) {
    const el       = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const progress  = maxScroll > 0 ? el.scrollTop / maxScroll : 0;
    maxScrollRef.current = Math.max(maxScrollRef.current, progress);
    if (!reachedRef.current && el.scrollTop + el.clientHeight >= el.scrollHeight - 16) {
      reachedRef.current = true;
      finishPart(2, true, Date.now() - startRef.current, 1);
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────
  if (transition) {
    return (
      <div className="st-transition fade-in">
        <span className="st-transition-icon">✅</span>
        <p className="st-transition-msg">
          {hResult?.reached ? 'You made it!' : 'Good try!'} Now scroll <strong>down</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="st-wrap">
      <div className="st-part-label">
        <span className="label">Part {part} of 2</span>
        <p className="st-direction">{part === 1 ? 'Scroll right →' : 'Scroll down ↓'}</p>
      </div>

      {part === 1 && (
        <div className="st-hscroll" onScroll={handleHScroll}>
          <div className="st-hrow">
            {H_ITEMS.map((emoji, i) => (
              <span key={i} className="st-item">{emoji}</span>
            ))}
            <span className="st-target">{TARGET}</span>
          </div>
        </div>
      )}

      {part === 2 && (
        <div className="st-vscroll" onScroll={handleVScroll}>
          {V_ITEMS.map((emoji, i) => (
            <span key={i} className="st-item">{emoji}</span>
          ))}
          <span className="st-target">{TARGET}</span>
        </div>
      )}

      <p className="st-hint">
        {part === 1
          ? 'Swipe left to scroll — find the 🏁 at the end'
          : 'Swipe up to scroll — find the 🏁 at the bottom'}
      </p>
    </div>
  );
}

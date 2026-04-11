import { useState, useRef, useEffect } from 'react';
import { scoreDoubleTap } from '../../utils/scoring';
import './DoubleTap.css';

const ROUNDS        = 5;
const WINDOW_MS     = 1500; // Arthur has 1.5s to double-tap
const DOUBLE_TAP_MS = 350;  // two taps within this = double tap

export default function DoubleTap({ onComplete }) {
  const [roundIdx,  setRoundIdx]  = useState(0);
  // phase: 'ready' | 'active' | 'result'
  const [phase,     setPhase]     = useState('ready');
  const [result,    setResult]    = useState(null); // 'success' | 'single' | 'timeout'

  const successCount = useRef(0);
  const tapTimes     = useRef([]);
  const timeoutRef   = useRef(null);
  const timerRef     = useRef(null);
  const doneRef      = useRef(false);

  useEffect(() => () => {
    clearTimeout(timeoutRef.current);
    clearTimeout(timerRef.current);
  }, []);

  function startRound() {
    tapTimes.current = [];
    setResult(null);
    setPhase('active');

    // Auto-timeout
    timeoutRef.current = setTimeout(() => {
      if (tapTimes.current.length === 0) {
        finishRound('timeout');
      }
    }, WINDOW_MS);
  }

  function handleTap() {
    if (phase !== 'active') return;
    const now = Date.now();
    tapTimes.current.push(now);

    if (tapTimes.current.length >= 2) {
      clearTimeout(timeoutRef.current);
      const gap = tapTimes.current[1] - tapTimes.current[0];
      finishRound(gap <= DOUBLE_TAP_MS ? 'success' : 'single');
      return;
    }

    // First tap — wait a bit to see if second comes, or auto-resolve on timeout
    timeoutRef.current = setTimeout(() => {
      if (tapTimes.current.length < 2) {
        finishRound('single');
      }
    }, DOUBLE_TAP_MS + 100);
  }

  function finishRound(outcome) {
    if (outcome === 'success') successCount.current += 1;
    setResult(outcome);
    setPhase('result');

    timerRef.current = setTimeout(() => {
      const next = roundIdx + 1;
      if (next >= ROUNDS) {
        doneRef.current = true;
        const score = scoreDoubleTap(successCount.current);
        onComplete(score, `${successCount.current} of ${ROUNDS} double taps successful`);
      } else {
        setRoundIdx(next);
        setPhase('ready');
      }
    }, 1400);
  }

  if (doneRef.current) {
    return (
      <div className="fade-in dt-done">
        <p>All rounds done — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div className="dt-wrap">

      {/* Progress dots */}
      <div className="dt-dots">
        {Array.from({ length: ROUNDS }, (_, i) => (
          <div
            key={i}
            className={[
              'dt-dot',
              i < roundIdx && 'dt-dot--done',
              i === roundIdx && phase !== 'ready' && 'dt-dot--active',
            ].filter(Boolean).join(' ')}
          />
        ))}
      </div>

      <p className="dt-round-lbl">Round {roundIdx + 1} of {ROUNDS}</p>

      {phase === 'ready' && (
        <div className="dt-ready fade-in">
          <p className="dt-hint">Double-tap the button — two quick taps!</p>
          <button className="btn btn-secondary dt-start-btn" onClick={startRound}>
            Start Round {roundIdx + 1} →
          </button>
        </div>
      )}

      {phase === 'active' && (
        <div className="dt-active fade-in">
          <p className="dt-hint dt-hint--go">Tap twice quickly!</p>
          <button
            className="dt-target"
            onPointerDown={handleTap}
            onContextMenu={e => e.preventDefault()}
            type="button"
          >
            TAP TAP
          </button>
        </div>
      )}

      {phase === 'result' && result && (
        <div className={`dt-result fade-in dt-result--${result}`}>
          {result === 'success' && <p className="dt-result-msg">✅ Double tap!</p>}
          {result === 'single'  && <p className="dt-result-msg">👆 Only one tap — try to tap twice fast</p>}
          {result === 'timeout' && <p className="dt-result-msg">⏱️ No tap detected</p>}
          {roundIdx + 1 < ROUNDS && <p className="dt-result-sub">Next round…</p>}
        </div>
      )}
    </div>
  );
}

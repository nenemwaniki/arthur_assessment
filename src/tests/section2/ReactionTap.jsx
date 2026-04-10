import { useState, useEffect, useRef } from 'react';
import { scoreReactionTap } from '../../utils/scoring';
import './ReactionTap.css';

const ROUNDS          = 3;
const MIN_DELAY_MS    = 2000;
const MAX_DELAY_MS    = 4000;
const MULTI_TAP_WIN   = 350;   // ms window after first green tap to catch multi-taps
const GREEN_TIMEOUT   = 8000;  // auto-miss if Arthur never taps the green button

export default function ReactionTap({ onComplete }) {
  const [round, setRound]   = useState(1);
  // phase: 'pre-start' | 'waiting' | 'green' | 'result'
  const [phase, setPhase]   = useState('pre-start');
  const [feedback, setFeedback] = useState(null); // shown during 'result' phase

  const timerRef    = useRef(null);
  const greenAtRef  = useRef(null);
  const tapsRef     = useRef(0);
  const resultsRef  = useRef([]); // { reactionMs|null, tappedEarly, multiTap, missed }

  // Clean up any pending timers on unmount (e.g. Retry pressed mid-test)
  useEffect(() => () => clearTimeout(timerRef.current), []);

  function startRound() {
    tapsRef.current   = 0;
    greenAtRef.current = null;
    setFeedback(null);
    setPhase('waiting');

    const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
    timerRef.current = setTimeout(() => {
      greenAtRef.current = Date.now();
      setPhase('green');
      // If Arthur never taps, auto-record as missed after GREEN_TIMEOUT
      timerRef.current = setTimeout(() => {
        finishRound({ reactionMs: null, tappedEarly: false, multiTap: false, missed: true });
      }, GREEN_TIMEOUT);
    }, delay);
  }

  function handleTap() {
    if (phase === 'pre-start' || phase === 'result') return;

    if (phase === 'waiting') {
      clearTimeout(timerRef.current);
      finishRound({ reactionMs: null, tappedEarly: true, multiTap: false, missed: false });
      return;
    }

    if (phase === 'green') {
      tapsRef.current += 1;
      if (tapsRef.current === 1) {
        // First tap — record time, then wait briefly for any follow-up taps
        clearTimeout(timerRef.current);
        const reactionMs = Date.now() - greenAtRef.current;
        timerRef.current = setTimeout(() => {
          finishRound({
            reactionMs,
            tappedEarly: false,
            multiTap: tapsRef.current > 1,
            missed: false,
          });
        }, MULTI_TAP_WIN);
      }
      // Subsequent taps just increment tapsRef — the timer catches them
    }
  }

  function finishRound(result) {
    resultsRef.current.push(result);
    setFeedback(result);
    setPhase('result');

    const isLast = resultsRef.current.length >= ROUNDS;

    timerRef.current = setTimeout(() => {
      if (isLast) {
        // Map to shape expected by scoreReactionTap
        const scoreable = resultsRef.current.map(r => ({
          reactionMs:  r.reactionMs ?? 9999,
          tappedEarly: r.tappedEarly || r.missed,
          multiTap:    r.multiTap,
        }));
        const score = scoreReactionTap(scoreable);

        const valid = resultsRef.current.filter(r => !r.tappedEarly && !r.missed && r.reactionMs != null);
        const avgMs = valid.length > 0
          ? Math.round(valid.reduce((s, r) => s + r.reactionMs, 0) / valid.length)
          : null;
        const note = avgMs != null
          ? `Average reaction time: ${avgMs}ms`
          : 'No clean reaction times — all rounds were early or missed';
        onComplete(score, note);
      } else {
        setRound(r => r + 1);
        setPhase('pre-start');
        setFeedback(null);
      }
    }, 1600);
  }

  const done = resultsRef.current.length;

  return (
    <div className="rt-wrap">
      {/* Round progress dots */}
      <div className="rt-dots" aria-label={`Round ${round} of ${ROUNDS}`}>
        {Array.from({ length: ROUNDS }, (_, i) => (
          <div
            key={i}
            className={[
              'rt-dot',
              i < done                              && 'rt-dot--done',
              i + 1 === round && phase !== 'result' && 'rt-dot--current',
            ].filter(Boolean).join(' ')}
          />
        ))}
      </div>
      <p className="rt-round-lbl">Round {round} of {ROUNDS}</p>

      {/* ── Pre-start ── */}
      {phase === 'pre-start' && (
        <div className="rt-prestart fade-in">
          <p className="rt-hint">Get ready — tap the button the moment it turns green.</p>
          <button className="btn btn-secondary rt-start-btn" onClick={startRound}>
            Start Round {round} →
          </button>
        </div>
      )}

      {/* ── Waiting / Green ── */}
      {(phase === 'waiting' || phase === 'green') && (
        <div className="rt-tap-area">
          <button
            type="button"
            className={`rt-btn ${phase === 'green' ? 'rt-btn--green' : 'rt-btn--red'}`}
            onPointerDown={handleTap}
            onContextMenu={e => e.preventDefault()}
          >
            {phase === 'green' ? 'TAP!' : ''}
          </button>
          {phase === 'waiting' && (
            <p className="rt-hint rt-hint--sm">Don't tap yet…</p>
          )}
        </div>
      )}

      {/* ── Round result ── */}
      {phase === 'result' && feedback && (
        <div className={`rt-result fade-in ${feedback.tappedEarly || feedback.missed ? 'rt-result--bad' : 'rt-result--good'}`}>
          {feedback.tappedEarly && (
            <p className="rt-result-msg"><span className="rt-result-icon">❌</span> Too early!</p>
          )}
          {feedback.missed && (
            <p className="rt-result-msg"><span className="rt-result-icon">⏱️</span> No tap detected</p>
          )}
          {!feedback.tappedEarly && !feedback.missed && (
            <>
              <p className="rt-result-msg">
                <span className="rt-result-icon">✅</span>
                <strong>{feedback.reactionMs}ms</strong>
              </p>
              {feedback.multiTap && (
                <p className="rt-result-sub">Multiple taps detected — try for one clean tap</p>
              )}
            </>
          )}
          {done < ROUNDS && <p className="rt-result-sub">Next round starting…</p>}
        </div>
      )}
    </div>
  );
}

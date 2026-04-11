import { useState, useEffect, useRef } from 'react';
import { speak, isSpeechSupported } from '../../utils/speech';
import { scoreAudioWait } from '../../utils/scoring';

const QUESTIONS = [
  {
    text:    "Which one is a fruit? Apple or car?",
    options: ['🍎', '🚗'],
    correct: '🍎',
    labels:  ['Apple', 'Car'],
  },
  {
    text:    "Which one do you kick? Ball or cup?",
    options: ['⚽', '☕'],
    correct: '⚽',
    labels:  ['Ball', 'Cup'],
  },
  {
    text:    "Which one can fly? Plane or chair?",
    options: ['✈️', '🪑'],
    correct: '✈️',
    labels:  ['Plane', 'Chair'],
  },
];

// Animated wave bars
function WaveIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 36, justifyContent: 'center' }}>
      {[0.6, 1, 0.7, 1, 0.5, 0.85, 0.65].map((h, i) => (
        <div
          key={i}
          style={{
            width: 5,
            height: `${h * 100}%`,
            background: 'var(--accent)',
            borderRadius: 3,
            animation: `waveBar .8s ease-in-out ${i * 0.1}s infinite alternate`,
          }}
        />
      ))}
      <style>{`
        @keyframes waveBar {
          from { transform: scaleY(.4); opacity: .6; }
          to   { transform: scaleY(1);  opacity: 1;  }
        }
      `}</style>
    </div>
  );
}

export default function AudioWait({ onComplete }) {
  const [roundIdx, setRoundIdx] = useState(0);
  // phase per round: 'speaking' | 'picking' | 'result'
  const [phase,    setPhase]    = useState('speaking');
  const [tappedEarly, setTappedEarly] = useState(false); // tapped during speaking
  const [selected,    setSelected]    = useState(null);

  const resultsRef = useRef([]);
  const timerRef   = useRef(null);
  const doneRef    = useRef(false);
  const speakingRef = useRef(true); // are we still in the speaking phase?

  const question = QUESTIONS[roundIdx];

  // Start speaking whenever round/phase changes to 'speaking'
  useEffect(() => {
    if (phase !== 'speaking') return;
    speakingRef.current = true;

    // Fallback in case onEnd doesn't fire (some browsers)
    const estimate = question.text.length * 90 + 1000;
    const fallback = setTimeout(() => {
      if (speakingRef.current) {
        speakingRef.current = false;
        setPhase('picking');
      }
    }, estimate);

    speak(question.text, {
      rate: 0.85,
      onEnd: () => {
        clearTimeout(fallback);
        if (speakingRef.current) {
          speakingRef.current = false;
          setPhase('picking');
        }
      },
    });

    return () => {
      clearTimeout(fallback);
      speakingRef.current = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roundIdx, phase]);

  function handleEarlyTap() {
    if (phase !== 'speaking' || tappedEarly) return;
    setTappedEarly(true);
    // Record impulsive tap immediately — this round scores 0
    // Don't interrupt speech; wait for it to end then show result
  }

  function handlePick(emoji) {
    if (phase !== 'picking' || doneRef.current) return;
    setSelected(emoji);

    const waited  = !tappedEarly;
    const correct = emoji === question.correct;
    resultsRef.current.push({ waited, correct });

    setPhase('result');

    timerRef.current = setTimeout(() => {
      const next = roundIdx + 1;
      if (next >= QUESTIONS.length) {
        doneRef.current = true;
        const score = scoreAudioWait(resultsRef.current);
        const waited2 = resultsRef.current.filter(r => r.waited).length;
        onComplete(score, `Waited ${waited2} of ${QUESTIONS.length} rounds before answering`);
      } else {
        setRoundIdx(next);
        setPhase('speaking');
        setTappedEarly(false);
        setSelected(null);
      }
    }, 1200);
  }

  useEffect(() => () => {
    clearTimeout(timerRef.current);
  }, []);

  if (doneRef.current) {
    return (
      <div className="fade-in" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>All questions done — press <strong>Next</strong>.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', width: '100%' }}>

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: '.5rem' }}>
        {QUESTIONS.map((_, i) => (
          <div key={i} style={{
            width: 10, height: 10, borderRadius: '50%',
            background: i < roundIdx ? 'var(--success)' : i === roundIdx ? 'var(--accent)' : 'var(--border)',
            transition: 'background .3s',
          }} />
        ))}
      </div>

      {/* Speaking phase */}
      {phase === 'speaking' && (
        <div className="fade-in" style={{ textAlign: 'center', width: '100%' }}>
          <WaveIndicator />
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '.95rem' }}>
            Listening…
          </p>
          {!isSpeechSupported() && (
            <p style={{ marginTop: '.5rem', color: 'var(--warning)', fontSize: '.85rem' }}>
              Audio not supported — read the question above.
            </p>
          )}
          {/* Show question text as fallback */}
          <p style={{ marginTop: '.75rem', color: 'var(--text-muted)', fontSize: '.9rem', fontStyle: 'italic' }}>
            "{question.text}"
          </p>
          {/* Big tap-blocker area — records early tap */}
          <div
            onClick={handleEarlyTap}
            style={{
              marginTop: '1rem',
              padding: '1rem',
              borderRadius: 'var(--radius)',
              background: tappedEarly ? '#fee2e2' : 'transparent',
              cursor: 'default',
              minHeight: 60,
            }}
          >
            {tappedEarly && (
              <p style={{ color: 'var(--danger)', fontWeight: 600, fontSize: '.9rem' }}>
                Wait for the question to finish!
              </p>
            )}
          </div>
        </div>
      )}

      {/* Picking phase */}
      {phase === 'picking' && (
        <div className="fade-in" style={{ width: '100%', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Now tap your answer:
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            {question.options.map((emoji, i) => (
              <button
                key={emoji}
                onClick={() => handlePick(emoji)}
                style={{
                  width: 110, height: 110,
                  fontSize: '3.5rem',
                  border: '3px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--surface)',
                  cursor: 'pointer',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  gap: '.3rem',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all .15s',
                  userSelect: 'none',
                }}
              >
                {emoji}
                <span style={{ fontSize: '.65rem', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '.04em', textTransform: 'uppercase' }}>
                  {question.labels[i]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Result phase */}
      {phase === 'result' && (
        <div className="fade-in" style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '1rem' }}>
            {question.options.map(emoji => {
              const isSel     = selected === emoji;
              const isCorrect = emoji === question.correct;
              return (
                <div
                  key={emoji}
                  style={{
                    width: 88, height: 88,
                    fontSize: '3rem',
                    border: `3px solid ${isCorrect ? 'var(--success)' : isSel ? 'var(--danger)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius-lg)',
                    background: isCorrect ? '#dcfce7' : isSel ? '#fee2e2' : 'var(--surface)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: !isSel && !isCorrect ? 0.4 : 1,
                  }}
                >
                  {emoji}
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: '.9rem', color: tappedEarly ? 'var(--danger)' : selected === question.correct ? 'var(--success)' : 'var(--text-secondary)', fontWeight: 600 }}>
            {tappedEarly
              ? '⚡ Tapped too early this round'
              : selected === question.correct
              ? '✅ Correct!'
              : `❌ The answer was ${question.options[question.options.indexOf(question.correct)]}`}
          </p>
        </div>
      )}
    </div>
  );
}

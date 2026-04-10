// ── Web Speech API wrapper ────────────────────────────────────────────────────

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

/**
 * Speak text aloud.
 * @param {string} text - Text to speak.
 * @param {object} [opts]
 * @param {number} [opts.rate=0.9]   - Speech rate (0.1–10).
 * @param {number} [opts.pitch=1]    - Pitch (0–2).
 * @param {number} [opts.volume=1]   - Volume (0–1).
 * @param {function} [opts.onStart]  - Called when speech begins.
 * @param {function} [opts.onEnd]    - Called when speech ends.
 * @param {function} [opts.onError]  - Called on error.
 * @returns {SpeechSynthesisUtterance|null}
 */
export function speak(text, opts = {}) {
  if (!supported) {
    opts.onEnd?.();
    return null;
  }

  window.speechSynthesis.cancel(); // cancel any in-progress speech

  const utter = new SpeechSynthesisUtterance(text);
  utter.rate   = opts.rate   ?? 0.9;
  utter.pitch  = opts.pitch  ?? 1;
  utter.volume = opts.volume ?? 1;

  if (opts.onStart) utter.onstart = opts.onStart;
  if (opts.onEnd)   utter.onend   = opts.onEnd;
  if (opts.onError) utter.onerror = opts.onError;

  window.speechSynthesis.speak(utter);
  return utter;
}

/**
 * Stop any current speech.
 */
export function stopSpeech() {
  if (supported) window.speechSynthesis.cancel();
}

/**
 * Check whether the browser supports speech synthesis.
 */
export function isSpeechSupported() {
  return supported;
}

// ── Scoring helpers ───────────────────────────────────────────────────────────
// Each function takes raw test data and returns a score 0–10.

// Test 2.1 — Reaction Tap
// rounds: array of { reactionMs, tappedEarly, multiTap }
export function scoreReactionTap(rounds) {
  let total = 0;
  rounds.forEach(({ reactionMs, tappedEarly, multiTap }) => {
    if (tappedEarly) return; // no points for early tap
    total += 3;
    if (!multiTap) total += 1; // single-tap bonus
  });
  return Math.min(10, total);
}

// Test 2.2 — Accuracy Tap
// { inside, total }
export function scoreAccuracyTap({ inside, total }) {
  if (total === 0) return 0;
  return Math.round((inside / total) * 10);
}

// Test 2.3 — Scroll Test
// { hReached, hTime, hProgress, vReached, vTime, vProgress }
// times in seconds; progress 0–1 (how far scrolled through container)
export function scoreScrollTest({ hReached, hTime, hProgress = 0, vReached, vTime, vProgress = 0 }) {
  function partScore(reached, time, progress) {
    if (!reached) {
      // 0–2 based on how far through the content they scrolled
      if (progress >= 0.8) return 2;
      if (progress >= 0.4) return 1;
      return 0;
    }
    // Reached end — time bonus
    if (time <= 10) return 5;
    if (time <= 20) return 4;
    return 3;
  }
  return Math.min(10, partScore(hReached, hTime, hProgress) + partScore(vReached, vTime, vProgress));
}

// Test 2.4 — Long Press
// longestHoldMs (milliseconds)
export function scoreLongPress(longestHoldMs) {
  const s = longestHoldMs / 1000;
  if (s >= 3) return 10;
  if (s >= 2) return 6;
  if (s >= 1) return 3;
  if (s > 0)  return 1;
  return 0;
}

// Test 3.1 — Image Recall
// { correct, attempts }
export function scoreImageRecall({ correct, attempts }) {
  if (!correct) return 0;
  if (attempts === 1) return 10;
  return 5;
}

// Test 3.2 — Symbol Matching
// { correct, attempted } (out of 5 pairs)
export function scoreSymbolMatch({ correct, attempted }) {
  const base   = correct * 2;
  const effort = (attempted - correct) * 1;
  return Math.min(10, base + effort);
}

// Test 3.3 — Preference: 2 Options
// completedRounds (out of 5)
export function scorePreference2(completedRounds) {
  if (completedRounds >= 5) return 10;
  if (completedRounds >= 3) return 7;
  if (completedRounds >= 1) return 4;
  return 0;
}

// Test 3.4 — Preference: 4 Options
// { completedRounds, consistentWith3 }
export function scorePreference4({ completedRounds, consistentWith3 }) {
  let base = 0;
  if (completedRounds >= 5) base = 9;
  else if (completedRounds >= 3) base = 6;
  else if (completedRounds >= 1) base = 3;
  return Math.min(10, base + (consistentWith3 ? 1 : 0));
}

// Test 3.5 — Verb–Noun Pairing
// correctPairs (out of 3)
export function scoreVerbNoun(correctPairs) {
  const points = [0, 3, 7, 10];
  return points[Math.min(3, correctPairs)];
}

// Test 3.6 — Verb–Noun–Adjective Pairing
// groups: array of { verbOk, nounOk, adjOk }
export function scoreVerbNounAdj(groups) {
  let total = 0;
  groups.forEach(({ verbOk, nounOk, adjOk }) => {
    const correct = [verbOk, nounOk, adjOk].filter(Boolean).length;
    if (correct === 3) total += 4;
    else if (correct === 2) total += 2;
  });
  return Math.min(10, total);
}

// Test 3.7 — Audio Wait
// rounds: array of { waited, correct }
export function scoreAudioWait(rounds) {
  let total = 0;
  rounds.forEach(({ waited, correct }) => {
    if (!waited) return; // impulsive tap — 0 for this round
    total += 3;
    if (correct) total += 1;
  });
  return Math.min(10, total);
}

// ── New Section 2 tests ───────────────────────────────────────────────────────

// Test 2.5 — Different Size Buttons
// correctTaps (out of 4), misses (total mis-taps on background)
export function scoreDiffSizeButtons(correctTaps, misses = 0) {
  const base = Math.round((correctTaps / 4) * 10);
  const penalty = Math.min(2, Math.floor(misses / 3)); // -1 per 3 misses, max -2
  return Math.max(0, base - penalty);
}

// Test 2.6 — Double Tap
// successfulRounds (out of 5)
export function scoreDoubleTap(successfulRounds) {
  return Math.round((successfulRounds / 5) * 10);
}

// Test 2.7 — Scroll and Find
// { completed, timeMs }
export function scoreScrollFind({ completed, timeMs }) {
  if (!completed) return 2;
  if (timeMs <= 10000) return 10;
  if (timeMs <= 20000) return 8;
  if (timeMs <= 40000) return 6;
  return 5;
}

// Test 2.8 — Drag and Drop
// correctPlacements (out of 3)
export function scoreDragDrop(correctPlacements) {
  if (correctPlacements >= 3) return 10;
  if (correctPlacements === 2) return 7;
  if (correctPlacements === 1) return 3;
  return 0;
}

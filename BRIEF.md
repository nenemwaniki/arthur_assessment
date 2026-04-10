# Arthur's Assistive Technology Readiness Assessment App
## Project Brief for Claude Code

---

## Overview

A fully self-contained React web app to assess Arthur's assistive technology readiness across fine motor and cognitive skills. The app runs independently with no facilitator required. It guides Arthur through interactive tests, scores each one automatically, and produces a printable/exportable report at the end.

---

## User Profile

- **Name:** Arthur (young adult)
- **Context:** Being assessed for an assistive tech wearable (smartwatch-based AAC)
- **Interests:** Football, cars
- **Operates alone:** Yes — no therapist or caregiver needs to be present during the test
- **Completed by:** Jackie (Arthur's mother) commissioned this; Arthur interacts with the app directly

---

## Tech Stack

- **Framework:** React (Create React App)
- **Styling:** CSS Modules or plain CSS — clean, minimal, no childish aesthetics
- **Assets:** Emojis only (no external images needed)
- **Audio:** Web Speech API (browser text-to-speech, no audio files)
- **Export:** Print/PDF via `window.print()` with a print-specific CSS stylesheet
- **No backend:** Everything runs client-side

---

## Design Language

- **Tone:** Clean, minimal, clinical but warm
- **Target:** Young adult — not childish, not overly medical
- **Typography:** Large, legible sans-serif (e.g. Inter or system-ui)
- **Colours:** Neutral base (white/light grey), single accent colour (e.g. indigo or slate blue)
- **Buttons:** Large tap targets (minimum 64px height) — optimised for touchscreen
- **Feedback:** Subtle animations, not overwhelming
- **No clutter:** One task visible at a time

---

## App Flow

```
Intro Screen
  └── Start Assessment
        ├── Section 2: Fine Motor (4 tests)
        │     ├── Test 2.1 — Reaction Tap
        │     ├── Test 2.2 — Accuracy Tap
        │     ├── Test 2.3 — Scroll Test
        │     └── Test 2.4 — Long Press
        ├── Section 3: Cognitive Skills (7 tests)
        │     ├── Test 3.1 — Image Recall
        │     ├── Test 3.2 — Symbol Matching
        │     ├── Test 3.3 — Preference: 2 Options
        │     ├── Test 3.4 — Preference: 4 Options
        │     ├── Test 3.5 — Verb–Noun Pairing
        │     ├── Test 3.6 — Verb–Noun–Adjective Pairing
        │     └── Test 3.7 — Audio Playback Wait
        └── Report Screen
              ├── Section 2 Summary
              ├── Section 3 Summary
              └── Print / Export Button
```

---

## Navigation System (All Tests)

Every test screen has three controls:
- **Retry** — restart the current test, reset its score
- **Skip** — mark as skipped, move to next test
- **Next** — available only after test is complete or partially attempted

After each test, show a **brief feedback card** before moving on:
- ✅ Success message + score out of 10
- ⚠️ Partial message + partial score
- ❌ Fail message + 0 score

---

## Scoring Philosophy

- Scores are out of **10 per test**
- Cognitive tests are scored on **engagement quality**, not correctness
  - Did he complete it?
  - Did he wait appropriately?
  - Did he respond intentionally vs randomly?
- Partial scores are awarded — no binary pass/fail except where specified
- Skipped tests score 0 and are marked "Not Attempted" in the report

---

## Section 2: Fine Motor Tests

### Test 2.1 — Reaction Tap
**Instruction shown to Arthur:** "Wait for the button to turn green, then tap it."

**Behaviour:**
- Button starts red
- After a random delay (2–4 seconds), turns green
- Arthur must tap only after it turns green
- Repeated 3 rounds

**Scoring (out of 10):**
- +3 per round for tapping only after green (not before)
- +1 bonus for single tap (not multi-tap)
- Deduct points for tapping during red phase
- Max: 10

**Notes to record:** Average reaction time after green appears

---

### Test 2.2 — Accuracy Tap
**Instruction shown to Arthur:** "Tap inside the circle as many times as you can."

**Behaviour:**
- A circular target is displayed (medium size, not too small)
- Arthur taps for 10 attempts
- Record how many taps land inside the target vs outside

**Scoring (out of 10):**
- Score = (taps inside / total taps) × 10
- Round to nearest integer

**Notes to record:** Hit rate percentage

---

### Test 2.3 — Scroll Test
**Instruction shown to Arthur:** "Scroll to the end."

**Behaviour:**
- Part 1: Horizontal scroll — a row of items (emojis), must scroll to a flag/star at the far right
- Part 2: Vertical scroll — a column of items, must scroll to a flag/star at the bottom
- Time each part

**Scoring (out of 10):**
- 5 points per part (reached end = 5, did not reach = 0–2 based on progress)
- Bonus: faster than 10s per part = full marks; 10–20s = partial

**Notes to record:** Time taken for each direction

---

### Test 2.4 — Long Press
**Instruction shown to Arthur:** "Hold your finger on the button until it changes."

**Behaviour:**
- A button is displayed
- Arthur must press and hold for 3 seconds
- A circular progress animation fills as he holds
- On success: colour change animation (e.g. grey → green pulse)
- If he lifts before 3s, it resets

**Scoring (out of 10):**
- Complete hold (3s): 10
- 2–3s: 6
- 1–2s: 3
- Under 1s: 1
- No attempt: 0

**Notes to record:** Duration of longest hold attempt

---

## Section 3: Cognitive Tests

### Test 3.1 — Image Recall
**Instruction shown to Arthur:** "Look at this image carefully."

**Behaviour:**
- Display 1 random emoji from a set of 10 for 3 seconds
- Blank screen / pause for 5 seconds
- Display 5 emojis (the original + 4 distractors), randomised positions
- Arthur taps the one he saw

**Emoji set (10):** 🐶 🍎 🚗 ⚽ 🎸 🍕 🦁 🚀 🌟 🎯

**Scoring (out of 10):**
- Correct on first tap: 10
- Incorrect then correct: 5
- Incorrect only: 0

**Notes to record:** Response time, whether he hesitated

---

### Test 3.2 — Symbol Matching
**Instruction shown to Arthur:** "Match the items that go together."

**Behaviour:**
- Display related pairs (e.g. 🍞 + 🧈, ☕ + 🥛, 🎸 + 🎵, 🐟 + 🌊, 🔑 + 🚪)
- One item shown at the top
- 4 items shown in a row at the bottom (randomised, one is the correct match)
- Once Arthur taps either row, that row locks and he picks from the other
- Run for all 5 pairs

**Scoring (out of 10):**
- 2 points per correct pair
- 1 point for intentional attempt (tapped something, even if wrong)
- 0 for no engagement

**Notes to record:** Number of correct matches out of 5

---

### Test 3.3 — Preference: 2 Options
**Instruction shown to Arthur:** "Which do you prefer?"

**Behaviour:**
- Show 2 items side by side (comparable pairs)
- Arthur taps his preference
- 5 rounds, different pairs each round

**Pairs:**
1. 🍎 vs 🍊
2. ⚽ vs 🎸
3. 🚗 vs 🚀
4. 🍕 vs 🍔
5. 🐶 vs 🐱

**Scoring (out of 10):**
- Score based on completion and intentionality
- Completed all 5: 10
- Completed 3–4: 7
- Completed 1–2: 4
- No engagement: 0

**Notes to record:** Whether responses appeared consistent or random

---

### Test 3.4 — Preference: 4 Options
**Instruction shown to Arthur:** "Pick your favourite."

**Behaviour:**
- Same as 3.3 but now 4 options in a 2×2 grid
- 5 rounds

**Option sets:**
1. 🍎 🍊 🍇 🍓
2. ⚽ 🎸 🎮 🎯
3. 🚗 🚀 🚂 🚁
4. 🍕 🍔 🌮 🍜
5. 🐶 🐱 🦁 🐼

**Scoring (out of 10):**
- Same engagement model as 3.3
- Slight bonus if picks are consistent with 3.3 choices (shows intentionality)

**Notes to record:** Whether he was overwhelmed by 4 options vs 2

---

### Test 3.5 — Verb–Noun Pairing
**Instruction shown to Arthur:** "Match the action to the thing."

**Behaviour:**
- Top row: 3 verbs — **Eat** | **Drink** | **Go**
- Bottom row: 3 nouns — **Mall** | **Juice** | **Chocolate** (randomised order)
- Arthur taps one from top row → that row locks → he taps match from bottom row
- Or vice versa — tap bottom first, top locks
- 3 pairs to complete

**Correct pairs:** Eat↔Chocolate, Drink↔Juice, Go↔Mall

**Scoring (out of 10):**
- 3–4 points per correct pair (10 max)
- Partial for completion without correct match

**Notes to record:** Number of correct semantic matches

---

### Test 3.6 — Verb–Noun–Adjective Pairing
**Instruction shown to Arthur:** "Match the words."

**Behaviour:**
- Same 2-row format as 3.5 but now a third adjective row is added
- Top row: Verbs — **Eat** | **Drink** | **Go**
- Middle row: Adjectives — **Cold** | **Sweet** | **Big** (randomised)
- Bottom row: Nouns — **Mall** | **Juice** | **Chocolate** (randomised)
- Arthur taps one row to lock it, then picks from another
- Must complete all 3 in each group

**Correct groups:** Drink↔Cold↔Juice, Eat↔Sweet↔Chocolate, Go↔Big↔Mall

**Scoring (out of 10):**
- 3–4 points per fully correct group (verb + adjective + noun)
- Partial credit for 2 out of 3 correct in a group

**Notes to record:** Whether the third row caused confusion vs 3.5

---

### Test 3.7 — Audio Playback Wait
**Instruction shown to Arthur:** "Listen, then answer."

**Behaviour:**
- Use Web Speech API to speak a simple sentence (e.g. "Which one is a fruit — apple or car?")
- Display a visual waveform/speaking indicator while audio plays
- After audio finishes, display 2 choices as large emoji buttons: 🍎 vs 🚗
- Track whether Arthur taps before or after audio finishes

**Questions (3 rounds):**
1. "Which one is a fruit? Apple or car?" → 🍎 vs 🚗 (correct: 🍎)
2. "Which one do you kick? Ball or cup?" → ⚽ vs ☕ (correct: ⚽)
3. "Which one can fly? Plane or chair?" → ✈️ vs 🪑 (correct: ✈️)

**Scoring (out of 10):**
- Waited for audio to finish before tapping: +3 per round
- Correct answer: +1 bonus per round
- Tapped during audio: 0 for that round (shows impulsivity)
- Max: 10 (with bonus rounding)

**Notes to record:** Whether he waited each round; answer accuracy

---

## Report Screen

### Layout
- Header: "Arthur's Assessment Report" + date
- Two sections: Fine Motor | Cognitive Skills
- Per test: test name, score badge (X/10), engagement note, pass/partial/skip status
- Section totals (average score)
- Overall summary paragraph (auto-generated based on scores)
- Print button (triggers `window.print()`)

### Auto-generated Summary Logic
Use score ranges to generate a short paragraph:

| Range | Language |
|---|---|
| 8–10 | "Performed strongly — demonstrates clear ability" |
| 5–7 | "Showed partial ability — some support may help" |
| 2–4 | "Found this challenging — recommend further observation" |
| 0–1 | "Was unable to complete — not yet ready for this skill" |

### Print Styles
- Hide nav buttons, retry/skip controls
- Clean white background
- Show scores and notes only
- Add Anthropic/assessor branding placeholder at top

---

## State Management

Use a single top-level `assessmentState` object:

```js
{
  currentSection: 2 | 3,
  currentTest: 1–4 | 1–7,
  scores: {
    section2: { t1: null, t2: null, t3: null, t4: null },
    section3: { t1: null, t2: null, t3: null, t4: null, t5: null, t6: null, t7: null }
  },
  notes: {
    section2: { t1: "", t2: "", t3: "", t4: "" },
    section3: { t1: "", t2: "", t3: "", t4: "", t5: "", t6: "", t7: "" }
  },
  skipped: [],
  startTime: Date,
  endTime: Date
}
```

---

## File Structure (Recommended)

```
arthur-assessment/
├── public/
├── src/
│   ├── App.js                  # Main router/state
│   ├── index.css               # Global styles
│   ├── components/
│   │   ├── Intro.jsx
│   │   ├── SectionHeader.jsx   # Shown between sections
│   │   ├── TestShell.jsx       # Wraps every test (nav, feedback)
│   │   └── Report.jsx
│   ├── tests/
│   │   ├── section2/
│   │   │   ├── ReactionTap.jsx
│   │   │   ├── AccuracyTap.jsx
│   │   │   ├── ScrollTest.jsx
│   │   │   └── LongPress.jsx
│   │   └── section3/
│   │       ├── ImageRecall.jsx
│   │       ├── SymbolMatch.jsx
│   │       ├── Preference2.jsx
│   │       ├── Preference4.jsx
│   │       ├── VerbNoun.jsx
│   │       ├── VerbNounAdj.jsx
│   │       └── AudioWait.jsx
│   └── utils/
│       ├── scoring.js          # All scoring logic
│       ├── speech.js           # Web Speech API wrapper
│       └── report.js           # Summary generation logic
├── BRIEF.md                    # This file
└── package.json
```

---

## Build Order (Recommended for Claude Code)

1. App shell + routing + state structure
2. TestShell component (nav, feedback card, score display)
3. Section 2 tests (2.1 → 2.4)
4. Section 3 tests (3.1 → 3.7)
5. Report screen + print styles
6. Polish: transitions, accessibility, edge cases

---

## Key Rules

- Never show two tasks at once
- Always show instructions before a test begins (with a "Ready" button)
- Feedback card appears after every test before moving on
- Skipped tests are clearly marked in the report
- App must work on a tablet in portrait or landscape orientation
- No external dependencies beyond React — keep it lean

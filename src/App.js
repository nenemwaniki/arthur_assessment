import { useState, useCallback } from 'react';

import Intro         from './components/Intro';
import SectionHeader from './components/SectionHeader';
import TestShell     from './components/TestShell';
import Report        from './components/Report';

import ReactionTap     from './tests/section2/ReactionTap';
import AccuracyTap     from './tests/section2/AccuracyTap';
import ScrollTest      from './tests/section2/ScrollTest';
import LongPress       from './tests/section2/LongPress';
import DiffSizeButtons from './tests/section2/DiffSizeButtons';
import DoubleTap       from './tests/section2/DoubleTap';
import ScrollFind      from './tests/section2/ScrollFind';
import DragDrop        from './tests/section2/DragDrop';

import ImageRecall from './tests/section3/ImageRecall';
import SymbolMatch from './tests/section3/SymbolMatch';
import Preference2 from './tests/section3/Preference2';
import Preference4 from './tests/section3/Preference4';
import VerbNoun    from './tests/section3/VerbNoun';
import VerbNounAdj from './tests/section3/VerbNounAdj';
import AudioWait   from './tests/section3/AudioWait';

// ── Test registry ─────────────────────────────────────────────────────────────
const TEST_REGISTRY = [
  // Section 2 — Fine Motor (8 tests)
  {
    section: 2, index: 1, key: 't1',
    label:       'Reaction Tap',
    instruction: 'Wait for the button to turn green, then tap it.',
    emoji:       '🟢',
    Component:   ReactionTap,
  },
  {
    section: 2, index: 2, key: 't2',
    label:       'Accuracy Tap',
    instruction: 'Tap inside the circle as many times as you can.',
    emoji:       '🎯',
    Component:   AccuracyTap,
  },
  {
    section: 2, index: 3, key: 't3',
    label:       'Scroll Test',
    instruction: 'Scroll all the way to the end.',
    emoji:       '↔️',
    Component:   ScrollTest,
  },
  {
    section: 2, index: 4, key: 't4',
    label:       'Long Press',
    instruction: 'Hold your finger on the button until it changes.',
    emoji:       '👇',
    Component:   LongPress,
  },
  {
    section: 2, index: 5, key: 't5',
    label:       'Button Sizes',
    instruction: 'Tap each button once — they are different sizes.',
    emoji:       '🔲',
    Component:   DiffSizeButtons,
  },
  {
    section: 2, index: 6, key: 't6',
    label:       'Double Tap',
    instruction: 'When the button appears, tap it twice quickly.',
    emoji:       '👆',
    Component:   DoubleTap,
  },
  {
    section: 2, index: 7, key: 't7',
    label:       'Scroll & Find',
    instruction: 'Scroll right to find the matching emoji, then tap it.',
    emoji:       '🔍',
    Component:   ScrollFind,
  },
  {
    section: 2, index: 8, key: 't8',
    label:       'Drag & Drop',
    instruction: 'Drag each emoji to its matching box.',
    emoji:       '✋',
    Component:   DragDrop,
  },

  // Section 3 — Cognitive Skills (7 tests)
  {
    section: 3, index: 1, key: 't1',
    label:       'Image Recall',
    instruction: 'Look at the image carefully. Then pick the one you saw.',
    emoji:       '🖼️',
    Component:   ImageRecall,
  },
  {
    section: 3, index: 2, key: 't2',
    label:       'Symbol Matching',
    instruction: 'Match the items that go together.',
    emoji:       '🔗',
    Component:   SymbolMatch,
  },
  {
    section: 3, index: 3, key: 't3',
    label:       'Preference: 2 Options',
    instruction: 'Which do you prefer? Tap your answer.',
    emoji:       '👈',
    Component:   Preference2,
  },
  {
    section: 3, index: 4, key: 't4',
    label:       'Preference: 4 Options',
    instruction: 'Pick your favourite from the four choices.',
    emoji:       '⊞',
    Component:   Preference4,
  },
  {
    section: 3, index: 5, key: 't5',
    label:       'Verb–Noun Pairing',
    instruction: 'Match the action to the thing.',
    emoji:       '🔤',
    Component:   VerbNoun,
  },
  {
    section: 3, index: 6, key: 't6',
    label:       'Verb–Noun–Adj Pairing',
    instruction: 'Match the words together.',
    emoji:       '🔡',
    Component:   VerbNounAdj,
  },
  {
    section: 3, index: 7, key: 't7',
    label:       'Audio Wait',
    instruction: 'Listen to the question, then tap your answer.',
    emoji:       '🔊',
    Component:   AudioWait,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const sectionKey      = s => s === 2 ? 'section2' : 'section3';
const testKey         = i => `t${i}`;
const testId          = (s, t) => `s${s}t${t}`;
const maxTests        = s => s === 2 ? 8 : 7;
const getTestMeta     = (s, i) => TEST_REGISTRY.find(t => t.section === s && t.index === i);
const TOTAL_TESTS     = 15;

// ── Initial state ─────────────────────────────────────────────────────────────
function makeInitialState() {
  return {
    screen:         'intro',   // 'intro' | 'section-header' | 'test' | 'feedback' | 'report'
    currentSection: 2,
    currentTest:    1,
    retryCount:     0,         // incremented on retry → forces TestShell remount via key

    lastResult: null,          // { score, status, note, label } — held for feedback card

    scores: {
      section2: { t1: null, t2: null, t3: null, t4: null, t5: null, t6: null, t7: null, t8: null },
      section3: { t1: null, t2: null, t3: null, t4: null, t5: null, t6: null, t7: null },
    },
    notes: {
      section2: { t1: '', t2: '', t3: '', t4: '', t5: '', t6: '', t7: '', t8: '' },
      section3: { t1: '', t2: '', t3: '', t4: '', t5: '', t6: '', t7: '' },
    },
    skipped:   [],

    startTime: null,
    endTime:   null,
  };
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [state, setState] = useState(makeInitialState);

  const startAssessment = useCallback(() => {
    setState(s => ({ ...s, screen: 'section-header', currentSection: 2, startTime: new Date() }));
  }, []);

  const beginSection = useCallback(() => {
    setState(s => ({ ...s, screen: 'test', currentTest: 1 }));
  }, []);

  // Called by TestShell when Arthur presses Next after the test component signals done
  const completeTest = useCallback((score, note = '') => {
    setState(s => {
      const sk    = sectionKey(s.currentSection);
      const tk    = testKey(s.currentTest);
      const meta  = getTestMeta(s.currentSection, s.currentTest);
      const clamped = Math.min(10, Math.max(0, Math.round(score)));
      const status  = clamped >= 8 ? 'success' : clamped >= 4 ? 'partial' : 'fail';
      return {
        ...s,
        screen: 'feedback',
        scores: { ...s.scores, [sk]: { ...s.scores[sk], [tk]: clamped } },
        notes:  { ...s.notes,  [sk]: { ...s.notes[sk],  [tk]: note   } },
        lastResult: { score: clamped, status, note, label: meta?.label ?? '' },
      };
    });
  }, []);

  // Retry: clear this test's score, bump retryCount (forces TestShell remount)
  const retryTest = useCallback(() => {
    setState(s => {
      const sk = sectionKey(s.currentSection);
      const tk = testKey(s.currentTest);
      const id = testId(s.currentSection, s.currentTest);
      return {
        ...s,
        screen:     'test',
        retryCount: s.retryCount + 1,
        scores: { ...s.scores, [sk]: { ...s.scores[sk], [tk]: null } },
        notes:  { ...s.notes,  [sk]: { ...s.notes[sk],  [tk]: ''   } },
        skipped:    s.skipped.filter(x => x !== id),
        lastResult: null,
      };
    });
  }, []);

  // Skip: record score 0, go to feedback
  const skipTest = useCallback(() => {
    setState(s => {
      const sk   = sectionKey(s.currentSection);
      const tk   = testKey(s.currentTest);
      const id   = testId(s.currentSection, s.currentTest);
      const meta = getTestMeta(s.currentSection, s.currentTest);
      return {
        ...s,
        screen:  'feedback',
        scores:  { ...s.scores, [sk]: { ...s.scores[sk], [tk]: 0 } },
        skipped: s.skipped.includes(id) ? s.skipped : [...s.skipped, id],
        lastResult: { score: 0, status: 'skip', note: 'Not attempted', label: meta?.label ?? '' },
      };
    });
  }, []);

  // Advance from feedback: next test, next section header, or report
  const advance = useCallback(() => {
    setState(s => {
      if (s.currentTest < maxTests(s.currentSection)) {
        return { ...s, screen: 'test', currentTest: s.currentTest + 1, lastResult: null };
      }
      if (s.currentSection === 2) {
        return { ...s, screen: 'section-header', currentSection: 3, currentTest: 1, lastResult: null };
      }
      return { ...s, screen: 'report', endTime: new Date(), lastResult: null };
    });
  }, []);

  // ── Derived ──────────────────────────────────────────────────────────
  const {
    screen, currentSection, currentTest, retryCount,
    scores, notes, skipped, lastResult, startTime, endTime,
  } = state;

  const s2done = Object.values(scores.section2).filter(v => v !== null).length;
  const s3done = Object.values(scores.section3).filter(v => v !== null).length;

  const overallIndex = currentSection === 2 ? currentTest : 8 + currentTest;
  const progressPct  = screen === 'report' ? 100
                     : screen === 'intro'  ? 0
                     : Math.round(((s2done + s3done) / TOTAL_TESTS) * 100);

  const testMeta = getTestMeta(currentSection, currentTest);

  // Key changes whenever the test changes or is retried → clean remount of TestShell
  const shellKey = `${currentSection}-${currentTest}-${retryCount}`;

  return (
    <div className="app">
      {screen === 'intro' && (
        <Intro onStart={startAssessment} />
      )}

      {screen === 'section-header' && (
        <SectionHeader section={currentSection} onBegin={beginSection} />
      )}

      {(screen === 'test' || screen === 'feedback') && testMeta && (
        <TestShell
          key={shellKey}
          screen={screen}
          section={currentSection}
          testIndex={currentTest}
          testLabel={testMeta.label}
          instruction={testMeta.instruction}
          emoji={testMeta.emoji}
          overallIndex={overallIndex}
          totalTests={TOTAL_TESTS}
          progressPct={progressPct}
          lastResult={lastResult}
          TestComponent={testMeta.Component}
          onComplete={completeTest}
          onSkip={skipTest}
          onRetry={retryTest}
          onAdvance={advance}
        />
      )}

      {screen === 'report' && (
        <Report
          scores={scores}
          notes={notes}
          skipped={skipped}
          startTime={startTime}
          endTime={endTime}
          registry={TEST_REGISTRY}
        />
      )}
    </div>
  );
}

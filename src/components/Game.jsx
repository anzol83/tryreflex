import { useCallback, useEffect, useRef } from 'react';
import { STATUS, useReactionTest } from '../hooks/useReactionTest';
import { getEventTime } from '../utils/reactionUtils';
import GameArea from './GameArea.jsx';
import RoundTrack from './RoundTrack.jsx';
import Results from './Results.jsx';

const INTERACTIVE = 'a, button, input, textarea, select, summary, [contenteditable="true"]';

function liveMessage(status, lastTime, round) {
  switch (status) {
    case STATUS.READY:
      return 'Get ready.';
    case STATUS.WAITING:
      return `Round ${round}. Wait for green.`;
    case STATUS.ACTIVE:
      return 'Green. Click now!';
    case STATUS.RESULT:
      return `${lastTime} milliseconds.`;
    case STATUS.EARLY:
      return 'Too early. That one does not count. Press to retry.';
    case STATUS.PAUSED:
      return 'Paused because the tab was hidden. Press to retry the round.';
    default:
      return '';
  }
}

// Feedback sounds for the status an input moved to. Played after the reaction
// time has already been captured, so sound never affects a measurement.
const FEEDBACK = {
  [STATUS.RESULT]: 'tick',
  [STATUS.EARLY]: 'thunk',
  [STATUS.FINISHED]: 'chime',
};

export default function Game({ challenge, playSound = () => {} }) {
  const { status, times, lastTime, rounds, round, start, handleInput: rawInput } = useReactionTest();
  const areaRef = useRef(null);

  const handleInput = useCallback(
    (time) => {
      const next = rawInput(time);
      if (next && FEEDBACK[next]) playSound(FEEDBACK[next]);
      return next;
    },
    [rawInput, playSound],
  );

  // Move focus into the game area when a test starts, so Space/Enter just work.
  useEffect(() => {
    if (status === STATUS.READY) areaRef.current?.focus({ preventScroll: true });
  }, [status]);

  // Keyboard: Space / Enter respond during play, and start the test from idle.
  useEffect(() => {
    if (status === STATUS.FINISHED) return undefined;

    const onKeyDown = (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target instanceof Element ? e.target : null;
      const inArea = target && areaRef.current?.contains(target);
      // Leave other controls (links, buttons) to behave normally.
      if (!inArea && target?.closest(INTERACTIVE)) return;
      if (status === STATUS.IDLE && inArea) return; // the Start button handles itself

      e.preventDefault(); // stop Space from scrolling the page
      if (e.repeat) return; // a held key is not a new reaction
      if (status === STATUS.IDLE) start();
      else handleInput(getEventTime(e));
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [status, start, handleInput]);

  const onPointerDown = useCallback(
    (e) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      handleInput(getEventTime(e));
    },
    [handleInput],
  );

  if (status === STATUS.FINISHED) {
    return <Results times={times} challenge={challenge} onRetry={start} />;
  }

  return (
    <div>
      <p id="game-instructions" className="sr-only">
        Five rounds. After you start, the area turns amber: wait. When it turns green and says click now, tap, click,
        or press Space or Enter as fast as you can. Responding before green is a false start and the round is repeated.
      </p>
      <GameArea
        areaRef={areaRef}
        status={status}
        round={round}
        completed={times.length}
        rounds={rounds}
        lastTime={lastTime}
        onStart={start}
        onPointerDown={onPointerDown}
      />
      <RoundTrack times={times} rounds={rounds} current={status === STATUS.IDLE ? null : round} />
      <p className="sr-only" aria-live="assertive" aria-atomic="true">
        {liveMessage(status, lastTime, round)}
      </p>
    </div>
  );
}

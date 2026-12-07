import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ROUNDS, computeReaction, randomDelay } from '../utils/reactionUtils';

export const STATUS = {
  IDLE: 'idle',
  READY: 'ready', // brief "Get ready…" before the first wait
  WAITING: 'waiting', // amber, random delay running
  ACTIVE: 'active', // green, timing
  RESULT: 'result', // showing one round's time
  EARLY: 'early', // false start
  PAUSED: 'paused', // tab was hidden mid-round
  FINISHED: 'finished',
};

const READY_MS = 900;
// After a result or false start, ignore input briefly so a fast double-tap
// can't skip past the feedback straight into the next round.
const COOLDOWN_MS = 350;

/**
 * Reaction test state machine.
 *
 * `statusRef` is the synchronous source of truth for input handling; React
 * state only drives rendering. That way two inputs arriving in the same frame
 * (pointer + key, double tap) can never both be counted.
 */
export function useReactionTest({ rounds = ROUNDS } = {}) {
  const [status, setStatus] = useState(STATUS.IDLE);
  const [times, setTimes] = useState([]);
  const [lastTime, setLastTime] = useState(null);

  const statusRef = useRef(STATUS.IDLE);
  const timesRef = useRef([]);
  const timerRef = useRef(null);
  const rafRef = useRef(null);
  const signalRef = useRef(null);
  const enteredAtRef = useRef(0);

  const go = useCallback((next) => {
    statusRef.current = next;
    enteredAtRef.current = performance.now();
    setStatus(next);
  }, []);

  const clearTimers = useCallback(() => {
    if (timerRef.current != null) clearTimeout(timerRef.current);
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    timerRef.current = null;
    rafRef.current = null;
  }, []);

  const beginWaiting = useCallback(() => {
    clearTimers();
    signalRef.current = null;
    go(STATUS.WAITING);

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (statusRef.current !== STATUS.WAITING) return;
      if (document.hidden) {
        go(STATUS.PAUSED);
        return;
      }
      // Commit the green screen to the DOM synchronously, then start the clock.
      flushSync(() => go(STATUS.ACTIVE));
      signalRef.current = performance.now();
      // Refine to the start of the frame that actually paints the green.
      rafRef.current = requestAnimationFrame((frameTime) => {
        rafRef.current = null;
        if (statusRef.current === STATUS.ACTIVE && signalRef.current != null) {
          signalRef.current = Math.max(signalRef.current, frameTime);
        }
      });
    }, randomDelay());
  }, [clearTimers, go]);

  const start = useCallback(() => {
    clearTimers();
    timesRef.current = [];
    setTimes([]);
    setLastTime(null);
    signalRef.current = null;
    go(STATUS.READY);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (statusRef.current === STATUS.READY) beginWaiting();
    }, READY_MS);
  }, [beginWaiting, clearTimers, go]);

  const reset = useCallback(() => {
    clearTimers();
    timesRef.current = [];
    setTimes([]);
    setLastTime(null);
    go(STATUS.IDLE);
  }, [clearTimers, go]);

  /**
   * Single entry point for pointer, touch and keyboard input.
   * Returns the status it moved to, or null if the input was ignored.
   */
  const handleInput = useCallback(
    (inputTime) => {
      if (document.hidden) return null;
      const current = statusRef.current;
      const sinceEntered = performance.now() - enteredAtRef.current;

      switch (current) {
        case STATUS.WAITING:
          clearTimers();
          go(STATUS.EARLY);
          return STATUS.EARLY;

        case STATUS.ACTIVE: {
          clearTimers();
          const ms = computeReaction(signalRef.current, inputTime);
          signalRef.current = null;
          if (ms === null) {
            go(STATUS.EARLY);
            return STATUS.EARLY;
          }
          const next = [...timesRef.current, ms];
          timesRef.current = next;
          setTimes(next);
          setLastTime(ms);
          go(STATUS.RESULT);
          return STATUS.RESULT;
        }

        case STATUS.RESULT:
          if (sinceEntered < COOLDOWN_MS) return null;
          if (timesRef.current.length >= rounds) {
            go(STATUS.FINISHED);
            return STATUS.FINISHED;
          }
          beginWaiting();
          return STATUS.WAITING;

        case STATUS.EARLY:
        case STATUS.PAUSED:
          if (sinceEntered < COOLDOWN_MS) return null;
          beginWaiting();
          return STATUS.WAITING;

        default:
          // IDLE, READY and FINISHED ignore game-area input.
          return null;
      }
    },
    [beginWaiting, clearTimers, go, rounds],
  );

  // Abandon the current round if the tab is hidden: timing would be meaningless.
  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden) return;
      const s = statusRef.current;
      if (s === STATUS.READY || s === STATUS.WAITING || s === STATUS.ACTIVE) {
        clearTimers();
        signalRef.current = null;
        go(STATUS.PAUSED);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [clearTimers, go]);

  useEffect(() => clearTimers, [clearTimers]);

  return {
    status,
    times,
    lastTime,
    rounds,
    round: Math.min(times.length + 1, rounds),
    start,
    reset,
    handleInput,
  };
}

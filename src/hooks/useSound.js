import { useCallback, useState } from 'react';
import { playSound, unlockAudio } from '../utils/sound';

const KEY = 'reflex:sound';

function readSaved() {
  try {
    return localStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
}

/** Sound preference: off by default, remembered in this browser. */
export function useSound() {
  const [enabled, setEnabled] = useState(readSaved);

  const toggle = useCallback(() => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(KEY, next ? 'on' : 'off');
    } catch {
      // Private mode etc. — the toggle still works for this visit.
    }
    if (next) {
      unlockAudio(); // we're inside the click, so browsers allow it
      playSound('tick');
    }
  }, [enabled]);

  const play = useCallback((name) => enabled && playSound(name), [enabled]);

  return { enabled, toggle, play };
}

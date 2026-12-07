import { Play } from 'lucide-react';
import { STATUS } from '../hooks/useReactionTest';

// Each state has its own words and label, so colour is never the only cue.
const STATES = {
  [STATUS.READY]: {
    surface: 'bg-raise text-paper',
    label: 'Ready',
    title: 'Get ready…',
    titleClass: 'animate-breathe',
  },
  [STATUS.WAITING]: {
    surface: 'bg-amber text-ink',
    label: 'Wait',
    title: 'Wait for green…',
    hint: 'Don’t click yet.',
  },
  [STATUS.ACTIVE]: {
    surface: 'bg-go text-ink',
    label: 'Go',
    title: 'CLICK NOW!',
    titleClass: 'animate-pop',
  },
  [STATUS.EARLY]: {
    surface: 'bg-err text-ink',
    label: 'False start',
    title: 'Too early!',
    titleClass: 'animate-nudge',
  },
  [STATUS.PAUSED]: {
    surface: 'bg-raise text-paper',
    label: 'Paused',
    title: 'Paused',
  },
  [STATUS.RESULT]: {
    surface: 'bg-raise text-paper',
    label: 'Result',
  },
};

export default function GameArea({ status, round, completed, rounds, lastTime, onStart, onPointerDown, areaRef }) {
  const idle = status === STATUS.IDLE;
  const state = STATES[status];
  const isLast = completed >= rounds;
  const shownRound = status === STATUS.RESULT ? completed : round;

  return (
    <div
      ref={areaRef}
      role={idle ? undefined : 'button'}
      tabIndex={idle ? undefined : 0}
      aria-label={idle ? undefined : `Reaction test, round ${shownRound} of ${rounds}`}
      aria-describedby="game-instructions"
      onPointerDown={idle ? undefined : onPointerDown}
      onContextMenu={idle ? undefined : (e) => e.preventDefault()}
      className={[
        'relative h-[min(56svh,460px)] min-h-[320px] w-full overflow-hidden rounded-[28px] sm:rounded-[36px]',
        'touch-manipulation select-none outline-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]',
        'focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-4 focus-visible:ring-offset-ink',
        idle ? 'border border-line bg-raise' : 'cursor-pointer',
        state?.surface ?? '',
        // The switch to green must be instant; other changes ease gently.
        status === STATUS.ACTIVE ? 'transition-none' : 'transition-colors duration-300 ease-out',
      ].join(' ')}
    >
      {idle ? (
        <IdleContent onStart={onStart} />
      ) : (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-5 text-[11px] font-semibold uppercase tracking-[0.2em] opacity-70 sm:px-7 sm:pt-6">
            <span>{state.label}</span>
            <span className="tabular-nums">
              Round {shownRound} / {rounds}
            </span>
          </div>

          <div key={status} className="pointer-events-none flex h-full flex-col items-center justify-center px-6 text-center">
            {status === STATUS.RESULT ? (
              <div className="animate-rise">
                <p className="text-[clamp(4.5rem,17vw,8.5rem)] font-bold leading-none tracking-[-0.06em] tabular-nums">
                  {lastTime}
                  <span className="ml-1 text-[0.3em] font-semibold tracking-normal text-mute">ms</span>
                </p>
                <p className="mt-5 text-sm text-mute sm:text-base">
                  {isLast ? 'Tap, or press Space, to see your results.' : `Tap, or press Space, for round ${completed + 1}.`}
                </p>
              </div>
            ) : (
              <>
                <p
                  className={`text-[clamp(2.4rem,8.5vw,4.75rem)] font-bold leading-none tracking-[-0.045em] ${state.titleClass ?? ''}`}
                >
                  {state.title}
                </p>
                <p className="mt-4 text-sm font-medium opacity-75 sm:text-base">
                  {status === STATUS.EARLY && `That one doesn’t count. Tap to retry round ${round}.`}
                  {status === STATUS.PAUSED && `You left the tab, so the round was stopped. Tap to retry round ${round}.`}
                  {state.hint}
                  {status === STATUS.ACTIVE && ' '}
                  {status === STATUS.READY && ' '}
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function IdleContent({ onStart }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-7 px-6 text-center">
      <p
        aria-hidden="true"
        className="text-[clamp(4.5rem,17vw,8.5rem)] font-bold leading-none tracking-[-0.06em] tabular-nums text-paper/[0.07]"
      >
        000<span className="ml-1 text-[0.3em] tracking-normal">ms</span>
      </p>
      <button
        type="button"
        onClick={onStart}
        className="group inline-flex items-center gap-2.5 rounded-full bg-paper px-8 py-4 text-base font-semibold text-ink transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-4 focus-visible:ring-offset-raise"
      >
        <Play aria-hidden="true" className="size-4 fill-current" />
        Start test
      </button>
      <p className="text-sm text-mute">Or press Space. Mouse, touch and keyboard all work.</p>
    </div>
  );
}

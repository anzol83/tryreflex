import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Share2 } from 'lucide-react';
import {
  average,
  best,
  buildShareMessage,
  buildShareText,
  buildShareUrl,
  resultMessage,
} from '../utils/reactionUtils';
import { shareResult } from '../utils/share';

const SHARE_FEEDBACK = {
  shared: 'Shared. Good luck to them.',
  copied: 'Copied to clipboard. Paste it anywhere.',
  failed: 'Couldn’t share or copy here. Try a screenshot instead.',
};

export default function Results({ times, challenge, onRetry }) {
  const avg = average(times);
  const fastest = best(times);
  const fastestIndex = times.indexOf(fastest);
  const { title, detail } = resultMessage(times, challenge);

  const headingRef = useRef(null);
  const [shareState, setShareState] = useState(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!shareState) return undefined;
    const id = setTimeout(() => setShareState(null), 3500);
    return () => clearTimeout(id);
  }, [shareState]);

  async function handleShare() {
    const url = buildShareUrl(avg, window.location.href);
    const outcome = await shareResult({
      title: 'REFLEX',
      text: buildShareText(avg),
      url,
      message: buildShareMessage(avg, url),
    });
    setShareState(outcome === 'cancelled' ? null : outcome);
  }

  return (
    <section
      aria-labelledby="results-heading"
      className="rounded-[28px] border border-line bg-raise px-6 py-9 sm:rounded-[36px] sm:px-12 sm:py-12"
    >
      <div className="animate-rise text-center">
        <h2
          id="results-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-xs font-medium uppercase tracking-[0.22em] text-mute outline-none"
        >
          Your average reaction time
        </h2>
        <p className="mt-3 text-[clamp(5.5rem,24vw,11rem)] font-bold leading-[0.9] tracking-[-0.065em] tabular-nums">
          {avg}
          <span className="ml-1 text-[0.25em] font-semibold tracking-normal text-mute">ms</span>
        </p>
        <p className="mt-6 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{title}</p>
        <p className="mx-auto mt-2 max-w-md text-mute">{detail}</p>
      </div>

      <dl className="animate-rise mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-2 [animation-delay:120ms] sm:grid-cols-6 sm:gap-3">
        <div className="flex flex-col justify-center rounded-2xl bg-go px-4 py-4 text-ink">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.18em]">Best</dt>
          <dd className="text-xl font-bold tabular-nums">{fastest}ms</dd>
        </div>
        {times.map((t, i) => (
          <div key={i} className="rounded-2xl border border-line px-4 py-4">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mute">
              Round {i + 1}
              {i === fastestIndex && <span className="sr-only"> (best)</span>}
            </dt>
            <dd className="text-lg font-semibold tabular-nums">{t}ms</dd>
          </div>
        ))}
      </dl>

      <div className="animate-rise mt-10 flex flex-col items-center justify-center gap-3 [animation-delay:200ms] sm:flex-row">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-paper px-7 py-4 font-semibold text-ink transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-4 focus-visible:ring-offset-raise sm:w-auto"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Try again
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-paper/25 px-7 py-4 font-semibold text-paper transition-[transform,border-color] duration-150 hover:scale-[1.03] hover:border-paper/60 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-4 focus-visible:ring-offset-raise sm:w-auto"
        >
          {shareState === 'copied' || shareState === 'shared' ? (
            <Check aria-hidden="true" className="size-4 text-go" />
          ) : (
            <Share2 aria-hidden="true" className="size-4" />
          )}
          Share result
        </button>
      </div>

      <p className="mt-4 h-5 text-center text-sm text-mute" role="status" aria-live="polite">
        {shareState ? SHARE_FEEDBACK[shareState] : ''}
      </p>

      <p className="mx-auto mt-6 max-w-md text-center text-xs leading-relaxed text-mute">
        Your result can vary depending on your device, screen refresh rate and input method.
      </p>
    </section>
  );
}

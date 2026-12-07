/** Five fixed slots under the game area — fixed size, so no layout shift. */
export default function RoundTrack({ times, rounds, current }) {
  return (
    <ol className="mt-4 grid grid-cols-5 gap-2 sm:gap-3" aria-label="Round times">
      {Array.from({ length: rounds }, (_, i) => {
        const time = times[i];
        const done = time != null;
        const isCurrent = !done && current === i + 1;
        return (
          <li
            key={i}
            aria-current={isCurrent ? 'step' : undefined}
            className={`flex h-14 flex-col justify-center rounded-2xl border px-3 transition-colors duration-300 sm:h-16 sm:px-4 ${
              isCurrent ? 'border-paper/60' : 'border-line'
            }`}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mute">
              <span className="sr-only">Round </span>
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className={`text-sm font-semibold tabular-nums sm:text-base ${done ? 'text-paper' : 'text-mute/50'}`}>
              {done ? `${time}ms` : '—'}
              {!done && <span className="sr-only">not yet played</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

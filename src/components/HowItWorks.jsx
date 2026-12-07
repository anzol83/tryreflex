const STEPS = [
  { title: 'Five rounds', body: 'One test is five successful attempts. It takes under a minute.' },
  { title: 'Wait for green', body: 'The area turns amber, then green after a random 1.5–4.5 second delay.' },
  { title: 'React', body: 'Tap, click or press Space the instant you see green. Jump early and the round restarts.' },
  { title: 'See your average', body: 'You get your mean time, your best attempt and all five rounds.' },
];

export default function HowItWorks() {
  return (
    <>
      <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-6 border-t border-line">
        <div className="mx-auto w-full max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
          <h2 id="how-heading" className="text-3xl font-bold tracking-[-0.04em] sm:text-5xl">
            How it works
          </h2>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-t border-line pt-5">
                <span className="text-xs font-semibold tabular-nums tracking-[0.2em] text-mute">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 text-lg font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="About and privacy" className="border-t border-line">
        <div className="mx-auto grid w-full max-w-5xl gap-12 px-5 py-20 sm:grid-cols-2 sm:px-8">
          <div id="about" className="scroll-mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-mute">About</h2>
            <p className="mt-4 max-w-md leading-relaxed text-paper/85">
              REFLEX is a small, free experiment: one test, done well. No accounts, no ads, no leaderboards. Open it,
              see how fast you are, send it to a friend.
            </p>
          </div>
          <div id="privacy" className="scroll-mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-mute">Privacy</h2>
            <p className="mt-4 max-w-md leading-relaxed text-paper/85">
              Your results never leave your browser. Nothing is stored, tracked or sent to a server. When you share, the
              only thing in the link is your average.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

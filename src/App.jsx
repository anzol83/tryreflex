import { Analytics } from '@vercel/analytics/react';
import { useMemo } from 'react';
import Header from './components/Header.jsx';
import Game from './components/Game.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import Footer from './components/Footer.jsx';
import { parseChallenge } from './utils/reactionUtils';
import { useSound } from './hooks/useSound';

export default function App() {
  const challenge = useMemo(() => parseChallenge(window.location.search), []);
  const sound = useSound();

  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#test"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to the test
      </a>
      <Header soundOn={sound.enabled} onToggleSound={sound.toggle} />

      <main className="flex-1">
        <section className="mx-auto w-full max-w-5xl px-5 pb-20 pt-8 sm:px-8 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="animate-rise text-xs font-medium uppercase tracking-[0.22em] text-mute">
              A reaction time experiment
            </p>
            <h1 className="animate-rise mt-4 text-[clamp(2.6rem,9vw,5.75rem)] font-bold leading-[0.95] tracking-[-0.045em] [animation-delay:60ms]">
              How fast are you?
            </h1>
            <p className="animate-rise mt-4 text-base text-mute sm:mt-5 sm:text-lg [animation-delay:120ms]">
              A simple test of your reaction time.
            </p>
          </div>

          {challenge != null && (
            <p className="animate-rise mx-auto mt-6 w-fit rounded-full border border-line px-4 py-2 text-sm text-paper [animation-delay:160ms]">
              A friend averaged <span className="font-semibold tabular-nums text-go">{challenge}ms</span>.
              Can you beat it?
            </p>
          )}

          <div id="test" className="animate-rise mt-8 scroll-mt-6 sm:mt-12 [animation-delay:180ms]">
            <Game challenge={challenge} playSound={sound.play} />
          </div>

          <p className="mt-6 text-center text-sm text-mute">5 rounds. No pressure. Just reflexes.</p>
        </section>

        <HowItWorks />
      </main>

      <Footer />
      <Analytics />
    </div>
  );
}

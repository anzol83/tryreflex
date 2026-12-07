import { Logo } from './Header.jsx';

const LINK =
  'rounded text-mute transition-colors hover:text-paper focus-visible:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper';

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-10 sm:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <Logo className="text-lg" />
            <p className="mt-1 text-sm text-mute">How fast are you?</p>
          </div>
          <nav aria-label="Footer" className="flex gap-6 text-sm">
            <a href="#about" className={LINK}>About</a>
            <a href="#privacy" className={LINK}>Privacy</a>
            {/* TODO: replace with your real contact address */}
            <a href="mailto:anzol8329@gmail.com" className={LINK}>Contact</a>
          </nav>
        </div>
        <p className="max-w-2xl text-xs leading-relaxed text-mute/80">
          REFLEX measures the time between the screen turning green and your input reaching the browser. Display
          latency, refresh rate, input hardware and browser load all add delay, so treat results as a fun comparison
          on the same device, not a scientific or medical measurement.
        </p>
      </div>
    </footer>
  );
}

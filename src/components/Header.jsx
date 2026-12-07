import { Volume2, VolumeX } from 'lucide-react';

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-baseline gap-1 font-bold tracking-[-0.04em] ${className}`}>
      REFLEX
      <span aria-hidden="true" className="inline-block size-[0.32em] rounded-full bg-go" />
    </span>
  );
}

export default function Header({ soundOn = false, onToggleSound }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8 sm:py-7">
      <a
        href="./"
        className="rounded-md text-xl outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
        aria-label="REFLEX home"
      >
        <Logo />
      </a>
      <nav aria-label="Main" className="flex items-center gap-1">
        <a
          href="#how-it-works"
          className="rounded-full px-3 py-2 text-sm text-mute transition-colors hover:text-paper focus-visible:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
        >
          How it works
        </a>
        {onToggleSound && (
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            aria-label="Sound effects"
            title={soundOn ? 'Sound on' : 'Sound off'}
            className={`grid size-11 place-items-center rounded-full transition-colors hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper ${
              soundOn ? 'text-paper' : 'text-mute'
            }`}
          >
            {soundOn ? <Volume2 aria-hidden="true" className="size-[18px]" /> : <VolumeX aria-hidden="true" className="size-[18px]" />}
          </button>
        )}
      </nav>
    </header>
  );
}

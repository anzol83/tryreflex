# REFLEX — How fast are you?

A five-round reaction time test. React + Vite + Tailwind CSS v4, no backend.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for timing / maths / sharing helpers
npm run build    # production build in dist/
```

## Before launch
- Replace `https://your-domain.com` in `index.html` (og:image, og:url, twitter:image) with your domain.
- Replace the Contact `mailto:` placeholder in `src/components/Footer.jsx`.
- `public/og-image.png` is a ready 1200×630 share image; swap it if you rebrand.

## How timing works
- `src/hooks/useReactionTest.js` is the state machine:
  idle → ready → waiting (amber, random 1500–4500 ms) → active (green) → result → … → finished.
  Clicking during amber is a false start ("Too early!") and the round is retried.
- The green screen is committed synchronously (`flushSync`) and the clock starts with
  `performance.now()`, then refined to the timestamp of the frame that paints it.
- Input time comes from the event's own high-resolution `timeStamp`, so handler delays don't inflate scores.
- One synchronous status ref gates all input, so pointer + keyboard or double taps can't double-count.
- Hiding the tab mid-round pauses it; timers are cleared on restart and unmount.
- The switch to green has no transition, so animations never delay the signal.

## Sharing
Web Share API with clipboard fallback. Shared links carry `?challenge=<avg>`, which shows
the friend's score on arrival and compares against it on the results screen.

## Sound
Optional feedback sounds, off by default (speaker icon in the header; the choice is saved in
`localStorage`). They're synthesized with the Web Audio API in `src/utils/sound.js`, so there are no
audio files. A tick plays on each recorded reaction, a low thud on a false start, and a chime when
the test finishes. The green signal itself is always silent, and sounds play only after the input
has been timed, so scores stay purely visual and comparable. On iPhone, the silent switch is respected.

## Structure
```
src/
  components/  Header, Game, GameArea, RoundTrack, Results, HowItWorks, Footer
  hooks/       useReactionTest.js, useSound.js
  utils/       reactionUtils.js (pure, unit-tested), share.js, sound.js
tests/         node:test unit tests
```

export const ROUNDS = 5;
export const MIN_DELAY_MS = 1500;
export const MAX_DELAY_MS = 4500;

/** Random wait before the green signal, in whole ms within [min, max]. */
export function randomDelay(min = MIN_DELAY_MS, max = MAX_DELAY_MS, rand = Math.random) {
  return Math.min(max, Math.max(min, Math.round(min + rand() * (max - min))));
}

/**
 * Best available timestamp for an input event, on the performance.now() clock.
 * Modern browsers give event.timeStamp as a high-resolution time on the same
 * clock, captured when the input happened rather than when our handler ran.
 * Anything that looks off (legacy epoch values, missing, in the future) falls
 * back to performance.now().
 */
export function getEventTime(event, now = performance.now()) {
  const t = event?.timeStamp;
  if (typeof t === 'number' && t > 0 && t <= now + 1 && now - t < 1000) return t;
  return now;
}

/**
 * Elapsed ms between the signal and the input. Returns null when the input
 * cannot be a valid reaction (no signal yet, or input before the signal),
 * so a negative time can never be recorded.
 */
export function computeReaction(signalTime, inputTime) {
  if (!Number.isFinite(signalTime) || !Number.isFinite(inputTime)) return null;
  const ms = inputTime - signalTime;
  if (ms < 0) return null;
  return Math.round(ms);
}

/** Arithmetic mean, rounded to the nearest whole millisecond. */
export function average(times) {
  if (!times.length) return 0;
  return Math.round(times.reduce((sum, t) => sum + t, 0) / times.length);
}

export function best(times) {
  return times.length ? Math.min(...times) : 0;
}

export function spread(times) {
  return times.length ? Math.max(...times) - Math.min(...times) : 0;
}

/** Reads a friend's score from ?challenge=247. Returns null if absent or implausible. */
export function parseChallenge(search) {
  const raw = new URLSearchParams(search).get('challenge');
  if (!raw || !/^\d{1,4}$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 && n <= 5000 ? n : null;
}

export function buildShareUrl(avg, href) {
  const url = new URL(href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('challenge', String(avg));
  return url.toString();
}

export function buildShareText(avg) {
  return `I scored ${avg}ms on REFLEX. Can you beat me?`;
}

export function buildShareMessage(avg, url) {
  return `${buildShareText(avg)}\n\nTry it: ${url}`;
}

/**
 * A factual headline for the results screen. Deliberately makes no claims
 * about how good the score is — only what the numbers themselves show.
 */
export function resultMessage(times, challenge = null) {
  const avg = average(times);
  const gap = spread(times);
  const detail = `Your fastest and slowest attempts were ${gap}ms apart.`;

  if (challenge == null) {
    return { title: 'Five rounds. One number.', detail };
  }
  const diff = challenge - avg;
  if (diff > 0) {
    return { title: 'Challenge beaten.', detail: `${diff}ms faster than the ${challenge}ms you were sent. ${detail}` };
  }
  if (diff < 0) {
    return { title: 'Not this time.', detail: `${-diff}ms behind the ${challenge}ms you were sent. ${detail}` };
  }
  return { title: 'Dead heat.', detail: `Exactly the ${challenge}ms you were sent. ${detail}` };
}

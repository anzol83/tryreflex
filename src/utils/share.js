/**
 * Share with the Web Share API where available, otherwise copy to clipboard.
 * Resolves to 'shared' | 'copied' | 'cancelled' | 'failed'.
 */
export async function shareResult({ title, text, url, message }) {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const data = { title, text, url };
    if (!navigator.canShare || navigator.canShare(data)) {
      try {
        await navigator.share(data);
        return 'shared';
      } catch (err) {
        if (err?.name === 'AbortError') return 'cancelled';
        // NotAllowedError etc. (e.g. inside an iframe) — fall through to copy.
      }
    }
  }
  return (await copyText(message)) ? 'copied' : 'failed';
}

export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the legacy path below.
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    el.remove();
    return ok;
  } catch {
    return false;
  }
}

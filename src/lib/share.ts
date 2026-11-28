export function gameUrl(): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}`;
}

export const SHARE_TEXT = 'Ik speel GRONINGEN ADVENTURE! Ontdek de kaart van Groningen en word een echte Groningen Expert. Kun jij mij verslaan?';

export function whatsappUrl(url = gameUrl()): string {
  return `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${url}`)}`;
}

export async function copyLink(url = gameUrl()): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

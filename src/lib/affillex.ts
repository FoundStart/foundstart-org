// Captures ?afx_ref=<affiliate id> from an Affillex affiliate link and keeps it 30 days.
// No secrets here. The sale is reported later, server side, only after a verified payment.
const K = 'afx_ref';
export function captureAffillexRef(): void {
  try {
    const v = new URLSearchParams(window.location.search).get('afx_ref');
    if (v && /^[0-9]{1,9}$/.test(v) && v !== '0') localStorage.setItem(K, JSON.stringify({ id: v, exp: Date.now() + 30 * 864e5 }));
  } catch { /* never break the site */ }
}
export function getAffillexRef(): string | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(K) || 'null');
    if (!s?.id) return undefined;
    if (s.exp && s.exp < Date.now()) { localStorage.removeItem(K); return undefined; }
    return String(s.id);
  } catch { return undefined; }
}

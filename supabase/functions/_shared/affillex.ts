// Affillex sale reporting. Best effort: never throws, never blocks a payment flow.
// Needs Supabase secrets AFFILLEX_KEY and AFFILLEX_CAMPAIGN (server only).
export const cleanAffillexRef = (v: unknown): string | null => {
  const s = String(v ?? '').trim();
  return /^[0-9]{1,9}$/.test(s) && s !== '0' ? s : null;
};
export async function reportAffillexSale(args: { affiliateId: unknown; orderId: string; amountCents: number; currency: string }): Promise<string> {
  try {
    const key = Deno.env.get('AFFILLEX_KEY'); const campaign = Number(Deno.env.get('AFFILLEX_CAMPAIGN'));
    const aff = cleanAffillexRef(args.affiliateId);
    if (!key || !campaign || !aff || !args.orderId || !(args.amountCents > 0)) return 'skipped';
    const res = await fetch('https://app.affillex.com/integration/s2sConvert', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ api_key: key, campaign_id: campaign, affiliate_id: Number(aff), order_id: args.orderId,
        order_total: Math.round(args.amountCents) / 100, order_currency: String(args.currency || 'usd').toUpperCase() }),
    });
    const j = await res.json().catch(() => ({}));
    return String(j?.status ?? res.status);
  } catch (e) { console.error('affillex report', (e as Error)?.message); return 'error'; }
}

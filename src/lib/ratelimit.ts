/* A real token bucket — the same algorithm family as TrafficShield,
   running client-side on the contact form. Capacity 3 tokens,
   1 token refilled every 20 seconds. Exceed it: HTTP 429, obviously. */

const BUCKET_KEY = 'andliv.bucket.v1';
const CAPACITY = 3;
const REFILL_MS = 20_000;

interface Bucket {
  tokens: number;
  lastRefill: number;
}

function readBucket(): Bucket {
  try {
    const raw = localStorage.getItem(BUCKET_KEY);
    if (raw) {
      const b = JSON.parse(raw) as Bucket;
      if (typeof b.tokens === 'number' && typeof b.lastRefill === 'number') return b;
    }
  } catch {
    /* fall through to fresh bucket */
  }
  return { tokens: CAPACITY, lastRefill: Date.now() };
}

export interface RateResult {
  allowed: boolean;
  tokensLeft: number;
  retryAfterMs: number;
}

export function tryConsume(): RateResult {
  const now = Date.now();
  const b = readBucket();

  const elapsed = now - b.lastRefill;
  const refilled = Math.min(CAPACITY, b.tokens + Math.floor(elapsed / REFILL_MS));
  const lastRefill = refilled === CAPACITY ? now : b.lastRefill + Math.floor(elapsed / REFILL_MS) * REFILL_MS;

  if (refilled >= 1) {
    const after = { tokens: refilled - 1, lastRefill };
    try {
      localStorage.setItem(BUCKET_KEY, JSON.stringify(after));
    } catch {
      /* ignore */
    }
    return { allowed: true, tokensLeft: after.tokens, retryAfterMs: 0 };
  }

  const retryAfterMs = REFILL_MS - (now - lastRefill);
  return { allowed: false, tokensLeft: 0, retryAfterMs };
}

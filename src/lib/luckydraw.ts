import crypto from "crypto";

export function maskWinnerName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return "Winner";
  const first = parts[0];
  const maskedFirst =
    first.length <= 2 ? `${first[0]}*` : `${first.slice(0, 2)}${"*".repeat(Math.min(5, first.length - 2))}`;
  if (parts.length === 1) return maskedFirst;
  const last = parts[parts.length - 1];
  return `${maskedFirst} ${last[0].toUpperCase()}.`;
}

export function formatCouponNumber(seq: number): string {
  return `SLRJ-2027-${String(seq).padStart(5, "0")}`;
}

/**
 * Cryptographically secure uniform random selection of 3 distinct coupons.
 */
export function selectThreeCryptoWinners<T>(items: T[]): [T, T, T] {
  if (items.length < 3) {
    throw new Error("At least 3 eligible coupons are required to run the draw.");
  }
  const pool = [...items];
  const winners: T[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = crypto.randomInt(0, pool.length);
    winners.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return [winners[0], winners[1], winners[2]];
}

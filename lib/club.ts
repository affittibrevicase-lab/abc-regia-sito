import "server-only";
import type { ClubDiscounts } from "./copy";
import { findPromo } from "./server-data";

/** Current discounts of the guest club, from the promo codes. Null while either code is off: then the club is not offered. */
export async function getClub(): Promise<ClubDiscounts | null> {
  try {
    const [friend, back] = await Promise.all([findPromo("AMICO"), findPromo("BENTORNATO")]);
    return friend && back ? { friend: friend.discount_bps / 100, back: back.discount_bps / 100 } : null;
  } catch {
    return null;
  }
}

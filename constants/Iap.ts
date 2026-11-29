/**
 * In-app purchase constants for 은하사주.
 *
 * Product choice (locked for MVP):
 * - Type: **non-consumable** (Apple) / one-time non-consumable product (Google Play)
 * - Why: one payment permanently unlocks the detailed saju report for that store
 *   account. Restore Purchases can re-grant the entitlement after reinstall.
 * - Not a subscription and not a consumable (report is not a re-buyable coin pack).
 * - Display price: the store's localized `displayPrice` (or legacy `localizedPrice`).
 *   Before product info loads, and whenever the store is unavailable, the UI
 *   falls back to 1,100원 (current Play Console KRW price).
 */

/** App Store Connect / Play Console product ID — create with this exact id. */
export const DETAIL_REPORT_PRODUCT_ID = 'com.eunha.saju.detail.report' as const;

/** Fallback KRW label when store product info is not loaded yet. */
export const DETAIL_REPORT_PRICE_FALLBACK = '1,100원' as const;

/** @deprecated Use DETAIL_REPORT_PRICE_FALLBACK. Kept so older imports still compile. */
export const DETAIL_REPORT_PRICE_DISPLAY = DETAIL_REPORT_PRICE_FALLBACK;

/** Store product kind we configure in consoles. */
export const DETAIL_REPORT_PRODUCT_KIND = 'non-consumable' as const;

export const IapProducts = {
  detailReport: {
    id: DETAIL_REPORT_PRODUCT_ID,
    kind: DETAIL_REPORT_PRODUCT_KIND,
    priceDisplay: DETAIL_REPORT_PRICE_FALLBACK,
    /** finishTransaction isConsumable — false for permanent unlock. */
    isConsumable: false,
  },
} as const;

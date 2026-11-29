/**
 * Default / web stub for the native IAP bridge.
 * On iOS & Android Metro loads `nativeBridge.native.ts` instead.
 * Keeps `expo start` (web) and `expo export --platform web` free of StoreKit / Play Billing.
 */

import { isUserCancelledError as detectCancel } from './isUserCancelledError';

export type NativePurchase = {
  productId: string;
};

export async function nativeIsAvailable(): Promise<boolean> {
  return false;
}

export async function nativePurchaseDetailReport(): Promise<NativePurchase> {
  throw new Error('Native IAP is unavailable on web');
}

export async function nativeRestoreDetailReport(): Promise<boolean> {
  return false;
}

/** Web has no store catalog. Callers fall back to the KRW label. */
export async function nativeFetchDetailPrice(): Promise<string | null> {
  return null;
}

export function isUserCancelledError(error: unknown): boolean {
  return detectCancel(error);
}

export async function endConnection(): Promise<boolean> {
  return false;
}

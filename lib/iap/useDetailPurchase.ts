import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { Copy } from '@/constants/Copy';
import { DETAIL_REPORT_PRICE_FALLBACK } from '@/constants/Iap';
import { iapModeLabel } from '@/lib/iap/mode';
import {
  loadDetailPriceLabel,
  loadDetailUnlockState,
  purchaseDetailReport,
  restoreDetailReport,
} from '@/lib/iap/service';

type Busy = 'idle' | 'purchasing' | 'restoring';

/**
 * Detail-screen purchase / restore / unlock state.
 * Mock mode keeps `expo start` and web export working without a store account.
 */
export function useDetailPurchase() {
  const [unlocked, setUnlocked] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [busy, setBusy] = useState<Busy>('idle');
  const [priceLabel, setPriceLabel] = useState<string>(DETAIL_REPORT_PRICE_FALLBACK);
  const mode = iapModeLabel();

  useEffect(() => {
    let cancelled = false;
    loadDetailUnlockState().then((value) => {
      if (!cancelled) {
        setUnlocked(value);
        setHydrated(true);
      }
    });
    loadDetailPriceLabel().then((label) => {
      if (!cancelled && label.trim()) setPriceLabel(label.trim());
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const purchase = useCallback(async () => {
    if (busy !== 'idle') return;
    setBusy('purchasing');
    try {
      const result = await purchaseDetailReport();
      if (result.status === 'unlocked') {
        setUnlocked(true);
        Alert.alert(
          Copy.productPaySuccessTitle,
          result.mode === 'mock'
            ? Copy.productPaySuccessMockBody
            : Copy.productPaySuccessBody,
        );
        return;
      }
      if (result.status === 'cancelled') {
        return;
      }
      Alert.alert(Copy.productPayErrorTitle, result.message);
    } finally {
      setBusy('idle');
    }
  }, [busy]);

  const restore = useCallback(async () => {
    if (busy !== 'idle') return;
    setBusy('restoring');
    try {
      const result = await restoreDetailReport();
      if (result.status === 'restored') {
        setUnlocked(true);
        Alert.alert(
          Copy.productRestoreSuccessTitle,
          result.mode === 'mock'
            ? Copy.productRestoreSuccessMockBody
            : Copy.productRestoreSuccessBody,
        );
        return;
      }
      if (result.status === 'empty') {
        Alert.alert(
          Copy.productRestoreEmptyTitle,
          Copy.productRestoreEmptyBody,
        );
        return;
      }
      Alert.alert(Copy.productPayErrorTitle, result.message);
    } finally {
      setBusy('idle');
    }
  }, [busy]);

  return {
    unlocked,
    hydrated,
    busy,
    mode,
    priceLabel,
    purchasing: busy === 'purchasing',
    restoring: busy === 'restoring',
    purchase,
    restore,
  };
}

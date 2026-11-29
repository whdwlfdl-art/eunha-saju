import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import {
  AdSlotPlaceholder,
  FadeIn,
  KeyMeta,
  LockedCard,
  Muted,
  PriceHighlight,
  PrimaryButton,
  ResultBlock,
  Screen,
  SecondaryButton,
  TextButton,
  Title,
} from '@/components/ui';
import { loadDetailReading, type DetailReading, type Gender } from '@/content';
import { Brand } from '@/constants/Colors';
import { Copy } from '@/constants/Copy';
import { openPrivacyPolicy } from '@/constants/Legal';
import { useDetailPurchase } from '@/lib/iap';

function parseGender(raw?: string): Gender {
  if (raw === 'male' || raw === 'other' || raw === 'female') return raw;
  return 'female';
}

function payLabel(price: string, purchasing: boolean): string {
  if (purchasing) return Copy.productPayLoading;
  return `${price}에 전체 리포트 열기`;
}

/**
 * Free teaser + locked chapters, or the full report after purchase.
 * Both /fortune and /detail render this so the funnel stays in one place.
 */
export default function ReadingScreen() {
  const params = useLocalSearchParams<{
    date?: string;
    time?: string;
    timeUnknown?: string;
    gender?: string;
  }>();

  const {
    unlocked,
    hydrated,
    mode,
    priceLabel,
    purchasing,
    restoring,
    purchase,
    restore,
  } = useDetailPurchase();

  const busy = purchasing || restoring;
  const birthKey = [
    params.date ?? '',
    params.time ?? '',
    params.timeUnknown ?? '',
    params.gender ?? '',
  ].join('|');
  const [loaded, setLoaded] = useState<{
    key: string;
    reading: DetailReading;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const birth = {
      date: params.date ?? '',
      time: params.time ?? '',
      timeUnknown: params.timeUnknown === '1' || !params.time,
      gender: parseGender(params.gender),
    };

    loadDetailReading({ birth }).then((result) => {
      if (!cancelled) setLoaded({ key: birthKey, reading: result });
    });

    return () => {
      cancelled = true;
    };
  }, [birthKey, params.date, params.time, params.timeUnknown, params.gender]);

  const reading = loaded?.key === birthKey ? loaded.reading : null;
  const ready = hydrated && reading != null;
  const freeHighlights =
    reading?.highlights.filter((item) =>
      ['별자리', '일간', '원소', '도화', '달'].includes(item.label),
    ) ?? [];

  return (
    <Screen scroll>
      <Title>{unlocked ? Copy.fortuneUnlockedHeader : Copy.fortuneHeader}</Title>

      {!ready || !reading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={Brand.sky} />
          <Muted>{hydrated ? Copy.fortuneLoading : Copy.purchaseHydrating}</Muted>
        </View>
      ) : !unlocked ? (
        <FadeIn style={styles.stack}>
          <Muted>{reading.teaser.chip}</Muted>
          <KeyMeta
            items={
              freeHighlights.length
                ? freeHighlights
                : [{ label: '별자리', value: reading.teaser.chip }]
            }
          />
          <ResultBlock body={reading.teaser.hook} />
          {reading.teaser.sections.map((section) => (
            <ResultBlock key={section.title} title={section.title} body={section.body} />
          ))}

          <View style={styles.lockLead}>
            <Muted>{Copy.fortuneLockedLead}</Muted>
          </View>
          <View style={styles.locks}>
            {reading.lockedPreviews.map((preview) => (
              <LockedCard key={preview.id} title={preview.title} />
            ))}
          </View>

          <View style={styles.pay}>
            <PriceHighlight amount={priceLabel} caption={Copy.productPrice} />
            {mode === 'mock' ? <Muted>{Copy.productMockBadge}</Muted> : null}
            <PrimaryButton
              label={payLabel(priceLabel, purchasing)}
              onPress={() => {
                void purchase();
              }}
              disabled={busy}
            />
            <SecondaryButton
              label={restoring ? Copy.productRestoreLoading : Copy.productRestore}
              onPress={() => {
                void restore();
              }}
              disabled={busy}
            />
            <AdSlotPlaceholder />
            <TextButton
              label={Copy.backHome}
              onPress={() => router.replace('/')}
              disabled={busy}
            />
            <TextButton
              label={Copy.privacyPolicy}
              onPress={() => {
                void openPrivacyPolicy();
              }}
              disabled={busy}
            />
          </View>
        </FadeIn>
      ) : (
        <FadeIn style={styles.stack}>
          <Muted>{reading.teaser.chip}</Muted>
          <KeyMeta items={reading.highlights} />
          <ResultBlock body={reading.summary} />
          {reading.sections.map((section, index) => (
            <View key={section.id} style={styles.section}>
              {index > 0 ? <View style={styles.hairline} /> : null}
              <ResultBlock title={section.title} body={section.body} />
            </View>
          ))}
          <Muted>{Copy.detailDisclaimer}</Muted>
          <TextButton label={Copy.backHome} onPress={() => router.replace('/')} />
          <TextButton
            label={Copy.privacyPolicy}
            onPress={() => {
              void openPrivacyPolicy();
            }}
          />
        </FadeIn>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: {
    marginTop: 48,
    alignItems: 'center',
    gap: 14,
  },
  stack: {
    marginTop: 22,
    gap: 18,
  },
  lockLead: {
    marginTop: 8,
  },
  locks: {
    gap: 10,
  },
  pay: {
    gap: 10,
    marginTop: 8,
  },
  section: {
    gap: 8,
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Brand.line,
    marginBottom: 8,
  },
});

import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import {
  AdSlotPlaceholder,
  FadeIn,
  KeyMeta,
  Muted,
  PriceHighlight,
  PrimaryButton,
  ResultBlock,
  Screen,
  SecondaryButton,
  SectionCliff,
  TextButton,
  Title,
} from '@/components/ui';
import { loadDetailReading, type DetailReading, type Gender } from '@/content';
import { Brand } from '@/constants/Colors';
import { Copy } from '@/constants/Copy';
import { openPrivacyPolicy } from '@/constants/Legal';
import { showDevMockChrome, useDetailPurchase } from '@/lib/iap';

function parseGender(raw?: string): Gender {
  if (raw === 'male' || raw === 'other' || raw === 'female') return raw;
  return 'female';
}

function payLabel(price: string, purchasing: boolean): string {
  if (purchasing) return Copy.productPayLoading;
  return `${price}에 전체 리포트 열기`;
}

/**
 * Every chapter opens, then cuts at a cliffhanger until purchase.
 * Both /fortune and /detail render this so the funnel stays in one place.
 */
export default function ReadingScreen() {
  const params = useLocalSearchParams<{
    date?: string;
    time?: string;
    timeUnknown?: string;
    gender?: string;
    name?: string;
  }>();

  const {
    unlocked,
    hydrated,
    priceLabel,
    purchasing,
    restoring,
    purchase,
    restore,
  } = useDetailPurchase();

  const devChrome = showDevMockChrome();
  const busy = purchasing || restoring;
  const birthKey = [
    params.date ?? '',
    params.time ?? '',
    params.timeUnknown ?? '',
    params.gender ?? '',
    params.name ?? '',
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
      name: params.name ?? '',
    };

    loadDetailReading({ birth }).then((result) => {
      if (!cancelled) setLoaded({ key: birthKey, reading: result });
    });

    return () => {
      cancelled = true;
    };
  }, [birthKey, params.date, params.time, params.timeUnknown, params.gender, params.name]);

  const reading = loaded?.key === birthKey ? loaded.reading : null;
  const ready = hydrated && reading != null;
  const freeHighlights =
    reading?.highlights.filter((item) =>
      ['별자리', '일간', '원소', '도화', '달', '이름'].includes(item.label),
    ) ?? [];

  const payBlock = (
    <View style={styles.pay}>
      <PriceHighlight amount={priceLabel} caption={Copy.productPrice} />
      {devChrome ? <Muted>{Copy.productMockBadge}</Muted> : null}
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
      {devChrome ? <AdSlotPlaceholder /> : null}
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
  );

  return (
    <Screen contentStyle={styles.screen}>
      {!ready || !reading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={Brand.sky} />
          <Muted>{hydrated ? Copy.fortuneLoading : Copy.purchaseHydrating}</Muted>
        </View>
      ) : (
        <>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            <Title>{unlocked ? Copy.fortuneUnlockedHeader : Copy.fortuneHeader}</Title>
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
              {unlocked
                ? reading.sections.map((section, index) => (
                    <View key={section.id} style={styles.section}>
                      {index > 0 ? <View style={styles.hairline} /> : null}
                      <ResultBlock title={section.title} body={section.body} />
                    </View>
                  ))
                : reading.sections.map((section, index) => (
                    <View key={section.id}>
                      <SectionCliff
                        title={section.title}
                        lead={section.lead}
                        cliffhanger={section.cliffhanger}
                      />
                      {index === 2 ? (
                        <View style={styles.midCta}>
                          <PrimaryButton
                            label={payLabel(priceLabel, purchasing)}
                            onPress={() => {
                              void purchase();
                            }}
                            disabled={busy}
                          />
                        </View>
                      ) : null}
                    </View>
                  ))}
              {unlocked ? <Muted>{Copy.detailDisclaimer}</Muted> : payBlock}
              {unlocked ? (
                <>
                  <TextButton label={Copy.backHome} onPress={() => router.replace('/')} />
                  <TextButton
                    label={Copy.privacyPolicy}
                    onPress={() => {
                      void openPrivacyPolicy();
                    }}
                  />
                </>
              ) : null}
            </FadeIn>
          </ScrollView>
          {!unlocked ? (
            <View style={styles.sticky}>
              <PrimaryButton
                label={payLabel(priceLabel, purchasing)}
                onPress={() => {
                  void purchase();
                }}
                disabled={busy}
              />
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingBottom: 12,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 12,
  },
  loading: {
    marginTop: 48,
    alignItems: 'center',
    gap: 14,
  },
  stack: {
    marginTop: 8,
    gap: 18,
  },
  pay: {
    gap: 10,
    marginTop: 8,
  },
  midCta: {
    marginTop: 16,
  },
  sticky: {
    paddingTop: 8,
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

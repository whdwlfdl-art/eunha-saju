import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { iconForTitle, ZodiacMark } from '@/components/decor';
import { PeriodPanel } from '@/components/PeriodPanel';
import { loadDetailReading, type DetailReading, type Gender } from '@/content';
import { composePeriodSet, type PeriodFortune } from '@/content/periodFortune';
import { Brand } from '@/constants/Colors';
import { Copy } from '@/constants/Copy';
import { Font } from '@/constants/Typography';
import { openPrivacyPolicy } from '@/constants/Legal';
import { showDevMockChrome, useDetailPurchase } from '@/lib/iap';
import { saveBirth } from '@/lib/savedBirth';

type FortuneTab = 'report' | 'week' | 'month' | 'year';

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
  const [tab, setTab] = useState<FortuneTab>('report');
  const [loaded, setLoaded] = useState<{
    key: string;
    reading: DetailReading;
    periods: { week: PeriodFortune; month: PeriodFortune; year: PeriodFortune };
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

    void saveBirth(birth);
    loadDetailReading({ birth }).then((result) => {
      if (!cancelled) {
        setLoaded({
          key: birthKey,
          reading: result,
          periods: composePeriodSet(birth),
        });
      }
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
            <ZodiacMark
              sign={
                reading.highlights.find((item) => item.label === '별자리')?.value ??
                ''
              }
            />
            <Title>{unlocked ? Copy.fortuneUnlockedHeader : Copy.fortuneHeader}</Title>
            <View style={styles.tabs}>
              {(
                [
                  ['report', Copy.tabReport],
                  ['week', Copy.tabWeek],
                  ['month', Copy.tabMonth],
                  ['year', Copy.tabYear],
                ] as const
              ).map(([id, label]) => {
                const on = tab === id;
                return (
                  <Pressable
                    key={id}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: on }}
                    onPress={() => setTab(id)}
                    style={[styles.tab, on && styles.tabOn]}>
                    <Text style={[styles.tabText, on && styles.tabTextOn]}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <FadeIn key={tab} style={styles.stack}>
              <Muted>{reading.teaser.chip}</Muted>
              <KeyMeta
                items={
                  freeHighlights.length
                    ? freeHighlights
                    : [{ label: '별자리', value: reading.teaser.chip }]
                }
              />
              {tab === 'report' ? <ResultBlock body={reading.teaser.hook} /> : null}
              {tab !== 'report' && loaded ? (
                <PeriodPanel fortune={loaded.periods[tab]} unlocked={unlocked} />
              ) : null}
              {tab === 'report' && unlocked
                ? reading.sections.map((section, index) => (
                    <View key={section.id} style={styles.section}>
                      {index > 0 ? <View style={styles.hairline} /> : null}
                      <ResultBlock
                        title={section.title}
                        body={section.body}
                        icon={iconForTitle(section.title)}
                      />
                    </View>
                  ))
                : null}
              {tab === 'report' && !unlocked
                ? reading.sections.map((section, index) => (
                    <View key={section.id}>
                      <SectionCliff
                        title={section.title}
                        lead={section.lead}
                        cliffhanger={section.cliffhanger}
                        icon={iconForTitle(section.title)}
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
                  ))
                : null}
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
  tabs: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabOn: {
    borderBottomColor: Brand.rose,
  },
  tabText: {
    fontFamily: Font.sansMedium,
    fontSize: 14,
    color: Brand.inkMuted,
  },
  tabTextOn: {
    fontFamily: Font.sansSemi,
    color: Brand.ink,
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

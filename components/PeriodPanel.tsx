import { StyleSheet, Text, View } from 'react-native';

import { iconForTitle, MiniIcon } from '@/components/decor';
import { Muted, SectionCliff } from '@/components/ui';
import { Brand } from '@/constants/Colors';
import { Font } from '@/constants/Typography';
import type { PeriodFortune, PeriodSlice } from '@/content/periodFortune';

export function PeriodPanel({
  fortune,
  unlocked,
}: {
  fortune: PeriodFortune;
  unlocked: boolean;
}) {
  const [overview, ...rest] = fortune.slices;
  return (
    <View style={styles.stack}>
      <Muted>{`${fortune.title} · ${fortune.rangeLabel}`}</Muted>
      {overview ? (
        <OverviewCard slice={overview} unlocked={unlocked} />
      ) : null}
      {rest.map((slice) =>
        unlocked ? (
          <View key={slice.id} style={styles.card}>
            <View style={styles.head}>
              <View style={styles.headLeft}>
                <MiniIcon name={iconForTitle(slice.title)} />
                <Text style={styles.title}>{slice.title}</Text>
              </View>
              {slice.stars ? <Text style={styles.stars}>{slice.stars}</Text> : null}
            </View>
            <Text style={styles.body}>{slice.body}</Text>
          </View>
        ) : (
          <SectionCliff
            key={slice.id}
            title={slice.title}
            lead={slice.lead}
            cliffhanger={slice.cliffhanger}
            icon={iconForTitle(slice.title)}
          />
        ),
      )}
    </View>
  );
}

function OverviewCard({
  slice,
  unlocked,
}: {
  slice: PeriodSlice;
  unlocked: boolean;
}) {
  if (!unlocked) {
    return (
      <SectionCliff
        title={slice.title}
        lead={slice.lead}
        cliffhanger={slice.cliffhanger}
        icon="star"
      />
    );
  }
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.headLeft}>
          <MiniIcon name="star" tint="#C4893A" />
          <Text style={styles.title}>{slice.title}</Text>
        </View>
      </View>
      {slice.stars ? <Text style={styles.bigStars}>{slice.stars}</Text> : null}
      <Text style={styles.body}>{slice.body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 14,
  },
  card: {
    backgroundColor: Brand.card,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#7A5EA8',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  title: {
    fontFamily: Font.sansSemi,
    fontSize: 16,
    color: Brand.sky,
    lineHeight: 24,
  },
  stars: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Brand.star,
    letterSpacing: 1,
  },
  bigStars: {
    fontFamily: Font.sans,
    fontSize: 18,
    color: Brand.star,
    letterSpacing: 2,
  },
  body: {
    fontFamily: Font.sans,
    fontSize: 16,
    color: Brand.ink,
    lineHeight: 28,
  },
});

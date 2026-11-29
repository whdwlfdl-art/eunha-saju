import { StyleSheet, View } from 'react-native';

import { Muted, ResultBlock, SectionCliff } from '@/components/ui';
import { Brand } from '@/constants/Colors';
import type { PeriodFortune } from '@/content/periodFortune';

export function PeriodPanel({
  fortune,
  unlocked,
}: {
  fortune: PeriodFortune;
  unlocked: boolean;
}) {
  return (
    <View style={styles.stack}>
      <Muted>{`${fortune.title} · ${fortune.rangeLabel}`}</Muted>
      {fortune.slices.map((slice, index) =>
        unlocked ? (
          <View key={slice.id} style={styles.section}>
            {index > 0 ? <View style={styles.hairline} /> : null}
            <ResultBlock
              title={slice.stars ? `${slice.title}  ${slice.stars}` : slice.title}
              body={slice.body}
            />
          </View>
        ) : (
          <SectionCliff
            key={slice.id}
            title={slice.title}
            lead={slice.lead}
            cliffhanger={slice.cliffhanger}
          />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 18,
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

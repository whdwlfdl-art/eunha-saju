import { StyleSheet, Text, View } from 'react-native';

import { Brand } from '@/constants/Colors';

const NAVY = Brand.sky;
const ROSE = '#E38AA8';
const GOLD = '#E7C56A';

export type IconName =
  | 'heart'
  | 'flame'
  | 'coin'
  | 'book'
  | 'briefcase'
  | 'leaf'
  | 'people'
  | 'star';

const SIGN_NAMES = [
  '양자리',
  '황소자리',
  '쌍둥이자리',
  '게자리',
  '사자자리',
  '처녀자리',
  '천칭자리',
  '전갈자리',
  '사수자리',
  '염소자리',
  '물병자리',
  '물고기자리',
] as const;

export function iconForTitle(title: string): IconName {
  if (title.includes('금전') || title.includes('재물')) return 'coin';
  if (title.includes('학업')) return 'book';
  if (title.includes('직장') || title.includes('사업')) return 'briefcase';
  if (title.includes('건강')) return 'leaf';
  if (title.includes('대인') || title.includes('이름') || title.includes('상황')) {
    return 'people';
  }
  if (title.includes('오행') || title.includes('바람') || title.includes('질투')) {
    return 'flame';
  }
  if (
    title.includes('연애') ||
    title.includes('케미') ||
    title.includes('재회') ||
    title.includes('결혼') ||
    title.includes('집착')
  ) {
    return 'heart';
  }
  return 'star';
}

/** Soft illustrated sky: gradient is painted by Screen; this adds moon and sparkles. */
export function DreamSkyBits() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.moon, { top: 8, right: 16 }]}>
        <View style={styles.moonDisk} />
        <View style={styles.moonBite} />
      </View>
      <Sparkle top={36} left={28} size={7} />
      <Sparkle top={78} left={64} size={4} />
      <Sparkle top={54} right={92} size={5} />
      <Sparkle top={120} right={36} size={4} />
      <Sparkle top={160} left={40} size={3} />
      <Sparkle top={210} right={70} size={5} />
      <View style={[styles.dot, { top: 96, left: 110 }]} />
      <View style={[styles.dot, { top: 44, right: 140 }]} />
      <View style={[styles.dot, { top: 188, left: 80, opacity: 0.45 }]} />
    </View>
  );
}

function Sparkle({
  top,
  left,
  right,
  size,
}: {
  top: number;
  left?: number;
  right?: number;
  size: number;
}) {
  return (
    <View
      style={{
        position: 'absolute',
        top,
        left,
        right,
        width: size,
        height: size,
        backgroundColor: GOLD,
        transform: [{ rotate: '45deg' }],
        opacity: 0.85,
      }}
    />
  );
}

export function MiniIcon({ name, tint = ROSE }: { name: IconName; tint?: string }) {
  return (
    <View style={[styles.iconBubble, { backgroundColor: `${tint}22` }]}>
      <Glyph name={name} color={tint} />
    </View>
  );
}

function Glyph({ name, color }: { name: IconName; color: string }) {
  if (name === 'heart') return <Heart color={color} />;
  if (name === 'flame') return <Flame color={color} />;
  if (name === 'coin') return <Coin color={color} />;
  if (name === 'book') return <Book color={color} />;
  if (name === 'briefcase') return <Briefcase color={color} />;
  if (name === 'leaf') return <Leaf color={color} />;
  if (name === 'people') return <People color={color} />;
  return <Star color={color} />;
}

function Heart({ color, scale = 1 }: { color: string; scale?: number }) {
  return (
    <View style={{ width: 16 * scale, height: 14 * scale }}>
      <View
        style={[
          styles.heartLobe,
          { backgroundColor: color, transform: [{ scale }] },
        ]}
      />
      <View
        style={[
          styles.heartLobe,
          { backgroundColor: color, left: 7, transform: [{ scale }] },
        ]}
      />
      <View
        style={[
          styles.heartPoint,
          { backgroundColor: color, transform: [{ rotate: '45deg' }, { scale }] },
        ]}
      />
    </View>
  );
}

function Flame({ color }: { color: string }) {
  return (
    <View style={[styles.flame, { backgroundColor: color }]}>
      <View style={[styles.flameCore, { backgroundColor: '#FFF6E8' }]} />
    </View>
  );
}

function Coin({ color }: { color: string }) {
  return (
    <View style={[styles.coin, { borderColor: color }]}>
      <View style={[styles.coinHole, { borderColor: color }]} />
    </View>
  );
}

function Book({ color }: { color: string }) {
  return (
    <View style={[styles.book, { borderColor: color }]}>
      <View style={[styles.bookSpine, { backgroundColor: color }]} />
    </View>
  );
}

function Briefcase({ color }: { color: string }) {
  return (
    <View style={styles.caseWrap}>
      <View style={[styles.caseHandle, { borderColor: color }]} />
      <View style={[styles.caseBody, { backgroundColor: color }]} />
    </View>
  );
}

function Leaf({ color }: { color: string }) {
  return <View style={[styles.leaf, { backgroundColor: color }]} />;
}

function People({ color }: { color: string }) {
  return (
    <View style={styles.people}>
      <View style={[styles.personHead, { backgroundColor: color, left: 1 }]} />
      <View style={[styles.personHead, { backgroundColor: color, right: 1 }]} />
      <View style={[styles.personBody, { backgroundColor: color }]} />
    </View>
  );
}

function Star({ color }: { color: string }) {
  return (
    <View style={styles.starBox}>
      <View style={[styles.starArm, { backgroundColor: color }]} />
      <View style={[styles.starArm, { backgroundColor: color, transform: [{ rotate: '90deg' }] }]} />
      <View style={[styles.starArm, { backgroundColor: color, transform: [{ rotate: '45deg' }] }]} />
    </View>
  );
}

/** Heart-shaped padlock used on locked chapters. Decorative; the word 잠김 is the label. */
export function HeartLock() {
  return (
    <View style={styles.lockWrap} accessibilityElementsHidden>
      <Sparkle top={-2} left={-6} size={5} />
      <Sparkle top={6} right={-8} size={4} />
      <View style={styles.lockHeart}>
        <Heart color={ROSE} scale={1.7} />
      </View>
      <View style={styles.padlock}>
        <View style={styles.shackle} />
        <View style={styles.padBody} />
      </View>
    </View>
  );
}

export function ZodiacMark({ sign }: { sign: string }) {
  const known = SIGN_NAMES.find((name) => sign.startsWith(name));
  if (!known) return null;
  return (
    <View style={styles.zodiacWrap} accessibilityLabel={known}>
      <SignDrawing name={known} />
    </View>
  );
}

const TEXT = '\uFE0E';
const ZODIAC_GLYPH: Record<(typeof SIGN_NAMES)[number], string> = {
  양자리: `♈${TEXT}`,
  황소자리: `♉${TEXT}`,
  쌍둥이자리: `♊${TEXT}`,
  게자리: `♋${TEXT}`,
  사자자리: `♌${TEXT}`,
  처녀자리: `♍${TEXT}`,
  천칭자리: `♎${TEXT}`,
  전갈자리: `♏${TEXT}`,
  사수자리: `♐${TEXT}`,
  염소자리: `♑${TEXT}`,
  물병자리: `♒${TEXT}`,
  물고기자리: `♓${TEXT}`,
};

function SignDrawing({ name }: { name: (typeof SIGN_NAMES)[number] }) {
  return <Text style={styles.zodiacGlyph}>{ZODIAC_GLYPH[name]}</Text>;
}

const styles = StyleSheet.create({
  moon: {
    position: 'absolute',
    width: 42,
    height: 42,
  },
  moonDisk: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3D98A',
  },
  moonBite: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F6E8FC',
    top: -4,
    right: -6,
  },
  dot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#F7E7A8',
  },
  iconBubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartLobe: {
    position: 'absolute',
    width: 9,
    height: 9,
    borderRadius: 5,
    top: 0,
  },
  heartPoint: {
    position: 'absolute',
    width: 10,
    height: 10,
    top: 4,
    left: 3,
  },
  flame: {
    width: 12,
    height: 16,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 2,
    transform: [{ rotate: '18deg' }],
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  flameCore: {
    width: 5,
    height: 6,
    borderRadius: 3,
    marginBottom: 2,
  },
  coin: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinHole: {
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1.5,
  },
  book: {
    width: 16,
    height: 13,
    borderWidth: 2,
    borderRadius: 2,
    alignItems: 'center',
  },
  bookSpine: {
    width: 2,
    height: '100%',
  },
  caseWrap: {
    alignItems: 'center',
  },
  caseHandle: {
    width: 8,
    height: 4,
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  caseBody: {
    width: 16,
    height: 9,
    borderRadius: 2,
  },
  leaf: {
    width: 12,
    height: 16,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
    transform: [{ rotate: '-30deg' }],
  },
  people: {
    width: 18,
    height: 14,
  },
  personHead: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    top: 0,
  },
  personBody: {
    position: 'absolute',
    width: 14,
    height: 6,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    bottom: 0,
    left: 2,
  },
  starBox: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starArm: {
    position: 'absolute',
    width: 4,
    height: 16,
    borderRadius: 2,
  },
  taurus: {
    width: 34,
    height: 36,
    alignItems: 'center',
  },
  taurusHorns: {
    width: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  taurusHorn: {
    width: 12,
    height: 14,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderColor: NAVY,
    borderTopLeftRadius: 10,
  },
  taurusRing: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: NAVY,
    marginTop: -6,
  },
  lockWrap: {
    width: 72,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockHeart: {
    position: 'absolute',
    top: 10,
  },
  padlock: {
    alignItems: 'center',
    marginTop: 8,
  },
  shackle: {
    width: 10,
    height: 7,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: Brand.white,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  padBody: {
    width: 14,
    height: 10,
    borderRadius: 2,
    backgroundColor: Brand.white,
    marginTop: -1,
  },
  zodiacGlyph: {
    fontSize: 34,
    lineHeight: 40,
    color: NAVY,
  },
  zodiacWrap: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)',
    shadowColor: '#7A5EA8',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  horn: {
    width: 14,
    height: 18,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: NAVY,
    borderTopLeftRadius: 12,
  },
  hornSm: {
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: NAVY,
    borderTopLeftRadius: 8,
    marginBottom: -2,
  },
  ring: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: NAVY,
  },
  pillar: {
    width: 2,
    height: 22,
    backgroundColor: NAVY,
    borderRadius: 1,
  },
  tinyRing: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: NAVY,
  },
  tail: {
    width: 16,
    height: 8,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: NAVY,
    borderBottomRightRadius: 8,
    marginTop: -2,
  },
  mStroke: {
    width: 2,
    height: 18,
    backgroundColor: NAVY,
    borderRadius: 1,
  },
  bar: {
    width: 22,
    height: 2,
    backgroundColor: NAVY,
    borderRadius: 1,
  },
  bowl: {
    width: 16,
    height: 8,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: NAVY,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  arrowHead: {
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: NAVY,
    transform: [{ rotate: '45deg' }],
    marginTop: -2,
  },
  arrowShaft: {
    width: 22,
    height: 2,
    backgroundColor: NAVY,
    transform: [{ rotate: '-40deg' }],
  },
  goat: {
    width: 20,
    height: 16,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: NAVY,
    borderBottomLeftRadius: 12,
  },
  wave: {
    width: 22,
    height: 6,
    borderBottomWidth: 2,
    borderColor: NAVY,
    borderBottomLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  fish: {
    width: 12,
    height: 16,
    borderWidth: 2,
    borderColor: NAVY,
    borderRadius: 8,
  },
});

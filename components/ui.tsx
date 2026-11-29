import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DreamSkyBits, HeartLock, MiniIcon, type IconName } from '@/components/decor';
import { Brand } from '@/constants/Colors';
import { Copy } from '@/constants/Copy';
import { Font } from '@/constants/Typography';

type ScreenProps = ViewProps & {
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Paper base + soft sky wash — room for designer to swap visuals later. */
export function Screen({
  scroll,
  style,
  contentStyle,
  children,
  ...props
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const pad = {
    paddingTop: Math.max(insets.top, 16) + 12,
    paddingBottom: Math.max(insets.bottom, 16) + 20,
    paddingHorizontal: 28,
  };

  const inner = scroll ? (
    <ScrollView
      contentContainerStyle={[pad, styles.scrollContent, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.fill, pad, contentStyle]}>{children}</View>
  );

  return (
    <View style={[styles.root, style]} {...props}>
      <LinearGradient
        colors={['#F7ECFF', '#FDE8F3', '#E8E4FF']}
        locations={[0, 0.48, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <DreamSkyBits />
      {inner}
    </View>
  );
}

/** Soft rise + fade for result sections (1 of the intentional motions). */
export function FadeIn({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useSharedValue(0);
  const rise = useSharedValue(12);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 440 }));
    rise.value = withDelay(delay, withTiming(0, { duration: 440 }));
  }, [delay, opacity, rise]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: rise.value }],
  }));

  return <Animated.View style={[animStyle, style]}>{children}</Animated.View>;
}

export function BrandMark() {
  return (
    <View style={styles.brandBlock}>
      <Text style={styles.brand}>{Copy.brand}</Text>
      <Text style={styles.brandEn}>{Copy.brandEn}</Text>
    </View>
  );
}

export function Title({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Body({ children }: { children: string }) {
  return <Text style={styles.body}>{children}</Text>;
}

export function Muted({ children }: { children: string }) {
  return <Text style={styles.muted}>{children}</Text>;
}

export function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

export function ResultBlock({
  title,
  body,
  icon,
}: {
  title?: string;
  body: string;
  icon?: IconName;
}) {
  const blocks = body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <View style={styles.card}>
      {title ? (
        <View style={styles.cardHead}>
          {icon ? <MiniIcon name={icon} /> : null}
          <Text style={styles.resultTitle}>{title}</Text>
        </View>
      ) : null}
      {blocks.map((block, index) => {
        const heading = /^##\s+(.+)$/.exec(block);
        if (heading) {
          return (
            <Text key={`${heading[1]}-${index}`} style={styles.resultSubhead}>
              {heading[1]}
            </Text>
          );
        }
        return (
          <Text key={index} style={styles.resultBody}>
            {block}
          </Text>
        );
      })}
    </View>
  );
}

/** Chapter opening, then a cliffhanger and a faded lock. */
export function SectionCliff({
  title,
  lead,
  cliffhanger,
  icon,
}: {
  title: string;
  lead: string;
  cliffhanger: string;
  icon?: IconName;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        {icon ? <MiniIcon name={icon} /> : null}
        <Text style={styles.resultTitle}>{title}</Text>
      </View>
      <Text style={styles.resultBody}>{lead}</Text>
      <Text style={styles.cliffLine}>{cliffhanger}</Text>
      <View style={styles.fadeLock} accessibilityLabel={`${title} 나머지 잠김`}>
        <HeartLock />
        <Text style={styles.lockLabel}>{Copy.fortuneLockBadge}</Text>
      </View>
    </View>
  );
}

/** Redacted chapter card — title visible, body visibly locked. */
export function LockedCard({ title }: { title: string }) {
  return (
    <View style={styles.lockedCard} accessibilityLabel={`${title}, 잠김`}>
      <Text style={styles.lockedTitle}>{title}</Text>
      <View style={styles.lockedBody}>
        <View style={styles.ghost} />
        <View style={[styles.ghost, styles.ghostMid]} />
        <View style={[styles.ghost, styles.ghostShort]} />
        <View style={styles.lockScrim}>
          <Text style={styles.lockLabel}>{Copy.fortuneLockBadge}</Text>
        </View>
      </View>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryShell,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <LinearGradient
        colors={['#C56B8A', '#A85BB8', '#6A4BC4']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.primaryBtn}>
        <Text style={styles.primaryBtnText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryBtn,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Text style={styles.secondaryBtnText}>{label}</Text>
    </Pressable>
  );
}

/** Lowest CTA weight — for dismiss / home, not competing with pay. */
export function TextButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.textBtn,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Text style={styles.textBtnLabel}>{label}</Text>
    </Pressable>
  );
}

/** Price hierarchy — store amount first, quiet caption under. */
export function PriceHighlight({
  amount,
  caption,
}: {
  amount: string;
  caption: string;
}) {
  return (
    <View style={styles.priceBlock}>
      <Text style={styles.priceAmount}>{amount}</Text>
      <Text style={styles.priceCaption}>{caption}</Text>
    </View>
  );
}

export function Field({ style, ...props }: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={Brand.inkMuted}
      style={[styles.field, style]}
      {...props}
    />
  );
}

export function AdSlotPlaceholder() {
  return (
    <View style={styles.adSlot} accessibilityLabel={Copy.adSlotLabel}>
      <Text style={styles.adSlotText}>{Copy.adSlotLabel}</Text>
    </View>
  );
}

/** Quiet key meta. Each pair stays together when the row wraps. */
export function KeyMeta({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <View style={styles.keyMetaRow}>
      {items.map((item) => (
        <View key={item.label} style={styles.pill}>
          <Text style={styles.keyMetaItem}>
            <Text style={styles.keyMetaLabel}>{item.label} </Text>
            <Text style={styles.keyMetaValue}>{item.value}</Text>
          </Text>
        </View>
      ))}
    </View>
  );
}

/** @deprecated Prefer KeyMeta — kept name alias for call sites during polish. */
export function KeyChipRow(props: {
  items: { label: string; value: string }[];
}) {
  return <KeyMeta {...props} />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Brand.paper,
  },
  fill: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  brandBlock: {
    marginBottom: 16,
  },
  brand: {
    fontFamily: Font.sansBold,
    fontSize: 42,
    color: Brand.ink,
    letterSpacing: -0.6,
    lineHeight: 52,
  },
  brandEn: {
    marginTop: 6,
    fontFamily: Font.sansMedium,
    fontSize: 13,
    color: Brand.skySoft,
    letterSpacing: 0.8,
  },
  title: {
    fontFamily: Font.sansBold,
    fontSize: 28,
    color: Brand.ink,
    lineHeight: 38,
    marginBottom: 12,
  },
  body: {
    fontFamily: Font.sans,
    fontSize: 16,
    color: Brand.ink,
    lineHeight: 27,
  },
  muted: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Brand.inkMuted,
    lineHeight: 22,
  },
  sectionLabel: {
    fontFamily: Font.sansSemi,
    fontSize: 13,
    color: Brand.sky,
    letterSpacing: 0.3,
    marginBottom: 10,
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
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultTitle: {
    fontFamily: Font.sansSemi,
    fontSize: 16,
    color: Brand.sky,
    lineHeight: 24,
    flexShrink: 1,
  },
  resultSubhead: {
    fontFamily: Font.sansSemi,
    fontSize: 15,
    color: Brand.ink,
    lineHeight: 22,
    marginTop: 6,
  },
  resultBody: {
    fontFamily: Font.sans,
    fontSize: 16,
    color: Brand.ink,
    lineHeight: 28,
  },
  primaryShell: {
    borderRadius: 28,
    shadowColor: '#6A4BC4',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryBtn: {
    paddingVertical: 17,
    paddingHorizontal: 22,
    borderRadius: 28,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: Font.sansSemi,
    color: Brand.white,
    fontSize: 16,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: 'rgba(255,255,255,0.88)',
    paddingVertical: 16,
    paddingHorizontal: 22,
    borderRadius: 28,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: Font.sansSemi,
    color: Brand.sky,
    fontSize: 16,
  },
  textBtn: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  textBtnLabel: {
    fontFamily: Font.sansMedium,
    color: Brand.inkMuted,
    fontSize: 15,
  },
  priceBlock: {
    marginTop: 20,
    marginBottom: 4,
    gap: 4,
  },
  priceAmount: {
    fontFamily: Font.sansBold,
    fontSize: 36,
    color: Brand.ink,
    letterSpacing: -0.8,
    lineHeight: 44,
  },
  priceCaption: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Brand.inkMuted,
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.5,
  },
  field: {
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: Font.sans,
    fontSize: 16,
    color: Brand.ink,
  },
  adSlot: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Brand.line,
    backgroundColor: 'transparent',
    borderRadius: 8,
    paddingVertical: 18,
    alignItems: 'center',
  },
  adSlotText: {
    fontFamily: Font.sans,
    color: Brand.inkMuted,
    fontSize: 13,
  },
  keyMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    backgroundColor: '#F7E7F2',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  keyMetaItem: {
    fontFamily: Font.sans,
    fontSize: 13,
    lineHeight: 20,
    color: Brand.inkMuted,
  },
  keyMetaLabel: {
    fontFamily: Font.sans,
    color: Brand.skySoft,
  },
  keyMetaValue: {
    fontFamily: Font.sansMedium,
    color: Brand.ink,
  },
  cliffBlock: {
    gap: 10,
  },
  cliffLine: {
    fontFamily: Font.sansSemi,
    fontSize: 16,
    lineHeight: 26,
    color: Brand.sky,
  },
  fadeLock: {
    marginTop: 4,
    borderRadius: 18,
    minHeight: 108,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: 'rgba(248, 232, 246, 0.9)',
    overflow: 'hidden',
  },
  fadeScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  lockedCard: {
    borderWidth: 1,
    borderColor: Brand.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  lockedTitle: {
    fontFamily: Font.sansSemi,
    fontSize: 15,
    color: Brand.ink,
    lineHeight: 22,
  },
  lockedBody: {
    position: 'relative',
    gap: 8,
    overflow: 'hidden',
    minHeight: 58,
    justifyContent: 'center',
  },
  ghost: {
    height: 10,
    width: '100%',
    borderRadius: 6,
    backgroundColor: Brand.line,
  },
  ghostMid: {
    width: '88%',
    opacity: 0.75,
  },
  ghostShort: {
    width: '64%',
    opacity: 0.55,
  },
  lockScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(246, 243, 238, 0.62)',
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  lockLabel: {
    fontFamily: Font.sansSemi,
    fontSize: 13,
    color: Brand.sky,
    letterSpacing: 0.4,
  },
});

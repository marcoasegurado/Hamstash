import { Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AnimatedValue } from '@/components/ui/animated-value';
import { PressableScale } from '@/components/ui/pressable-scale';
import type { SeedSlot } from '@/lib/larder';
import { colors } from '@/theme';

type ShapeProps = {
  /** Width in points; the height stays 1:2. */
  size?: number;
};

/** A full seed = money still in the larder (Figma node 105:351). */
export function SeedShape({ size = 24 }: ShapeProps) {
  return (
    <Svg width={size} height={size / 2} viewBox="0 0 24 12" fill="none">
      <Path
        d="M23 6C18 1.2 10 0.3 5 2.2C1.5 3.8 1.5 8.2 5 9.8C10 11.7 18 10.8 23 6Z"
        fill={colors.ink}
      />
      <Path
        d="M6 4.1C10.5 3 16 3.7 20 5.5M5 6H21M6 7.9C10.5 9 16 8.3 20 6.5"
        stroke={colors.paper}
        strokeWidth={0.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** A hollow hull = money already spent (Figma node 105:426). */
export function HullShape({ size = 24 }: ShapeProps) {
  return (
    <Svg width={size} height={size / 2} viewBox="0 0 24 12" fill="none">
      <Path
        d="M22.2005 5.28599C22.4745 5.51365 22.7413 5.7516 23 6C22.7413 6.2484 22.4745 6.48635 22.2005 6.71401M20.8236 4.26512C20.2254 3.86995 19.6031 3.51609 18.9636 3.20225M17.3901 2.52172C16.7182 2.268 16.0344 2.05438 15.3459 1.87955M13.6672 1.53026C12.9534 1.41371 12.2407 1.33736 11.5373 1.29975M9.82299 1.28483C9.09066 1.31185 8.37643 1.38205 7.69011 1.49361M6.01698 1.86369C5.66629 1.96363 5.32674 2.07584 5 2.2C4.71403 2.33073 4.45143 2.48015 4.21219 2.64521M3.16999 3.64023C2.79462 4.14224 2.55219 4.70277 2.44267 5.28038M2.44267 6.71962C2.55219 7.29723 2.79462 7.85776 3.16999 8.35977M4.21219 9.35479C4.45143 9.51985 4.71403 9.66927 5 9.8C5.32674 9.92416 5.66629 10.0364 6.01698 10.1363M7.69011 10.5064C8.37643 10.618 9.09066 10.6881 9.82299 10.7152M11.5373 10.7003C12.2407 10.6626 12.9533 10.5863 13.6672 10.4697M15.3459 10.1205C16.0344 9.94562 16.7182 9.732 17.3901 9.47828M18.9636 8.79775C19.6031 8.48391 20.2254 8.13005 20.8236 7.73488"
        stroke={colors.ink}
        strokeOpacity={0.5}
        strokeWidth={1.1}
      />
      <Path
        d="M9 6H18"
        stroke={colors.ink}
        strokeOpacity={0.3}
        strokeWidth={0.9}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** 40 slots max: full seeds first, then hollow hulls, with a hand-placed feel. */
export function SeedTray({ slots }: { slots: SeedSlot[] }) {
  // Only the composition matters: changing one seed for one hull re-draws the
  // tray, while a re-render with the same seeds stays perfectly still.
  const signature = slots.map((slot) => (slot === 'seed' ? '1' : '0')).join('');

  return (
    <AnimatedValue
      value={signature}
      containerStyle={styles.tray}
      style={styles.trayLayer}>
      {(key) => (
        <>
          {key.split('').map((slot, index) => {
            // Deterministic little rotations keep a 40-symbol grid from looking printed.
            const rotation = ((index * 37) % 9) - 4;
            const lift = ((index * 53) % 5) - 2;

            return (
              <View key={index} style={styles.cell}>
                <View style={{ transform: [{ rotate: `${rotation}deg` }, { translateY: lift }] }}>
                  {slot === '1' ? <SeedShape /> : <HullShape />}
                </View>
              </View>
            );
          })}
        </>
      )}
    </AnimatedValue>
  );
}

/** The seed-shaped add button at the right end of the v3 bottom nav. */
export function AddSeedButton({ onPress }: { onPress: () => void }) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel="Add transaction"
      onPress={onPress}
      activeScale={0.94}
      style={styles.addButton}>
      <View style={styles.addSeedBox}>
        <Svg
          width={64}
          height={40}
          viewBox="0 0 64 40"
          fill="none"
          style={styles.addSeedArt}>
          <Path
            d="M62 20C46.5 4 25 1 12.5 6C3.5 10 3.5 30 12.5 34C25 39 46.5 36 62 20Z"
            fill={colors.seedGold}
            stroke={colors.ink}
            strokeWidth={1.6}
          />
          <Path
            d="M16 12C26 8.5 40 10 51 16M13 20H54M16 28C26 31.5 40 30 51 24"
            stroke={colors.ink}
            strokeOpacity={0.28}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </Svg>
        <Plus size={22} color={colors.ink} strokeWidth={2.4} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  tray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  trayLayer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '12.5%',
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButton: {
    width: 76,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSeedBox: {
    width: 64,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSeedArt: {
    position: 'absolute',
    top: 0,
    left: 0,
    transform: [{ rotate: '-18deg' }],
  },
});

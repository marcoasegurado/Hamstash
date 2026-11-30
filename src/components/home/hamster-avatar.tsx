import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

/**
 * Mascot / Avatar badge from Figma node 25:281 (Cream variant), exported as
 * vector shapes so it stays crisp at any size.
 */
export function HamsterAvatar({ size = 44 }: { size?: number }) {
  const faceSize = size * 0.82;

  return (
    <View style={[styles.badge, { width: size, height: size, borderRadius: size / 2 }]}>
      <Svg width={faceSize} height={faceSize} viewBox="0 0 46 46" fill="none">
        <Path
          d="M23 46C35.7025 46 46 35.7026 46 23C46 10.2975 35.7025 5.72205e-06 23 5.72205e-06C10.2975 5.72205e-06 0 10.2975 0 23C0 35.7026 10.2975 46 23 46Z"
          fill={colors.primary}
        />
        <Path
          d="M23 42.4745C33.7554 42.4745 42.4745 33.7555 42.4745 23C42.4745 12.2446 33.7554 3.52556 23 3.52556C12.2446 3.52556 3.52555 12.2446 3.52555 23C3.52555 33.7555 12.2446 42.4745 23 42.4745Z"
          fill={colors.hamsterFace}
        />
        <Path
          d="M10.073 19.9781C14.4308 19.9781 17.9635 16.4454 17.9635 12.0876C17.9635 7.72978 14.4308 4.19708 10.073 4.19708C5.71519 4.19708 2.18248 7.72978 2.18248 12.0876C2.18248 16.4454 5.71519 19.9781 10.073 19.9781Z"
          fill={colors.hamsterEar}
          stroke={colors.hamsterOutline}
          strokeWidth={1.51095}
        />
        <Path
          d="M35.927 19.9781C40.2848 19.9781 43.8175 16.4454 43.8175 12.0876C43.8175 7.72978 40.2848 4.19708 35.927 4.19708C31.5692 4.19708 28.0365 7.72978 28.0365 12.0876C28.0365 16.4454 31.5692 19.9781 35.927 19.9781Z"
          fill={colors.hamsterEar}
          stroke={colors.hamsterOutline}
          strokeWidth={1.51095}
        />
        <Path
          d="M10.073 16.4526C12.4837 16.4526 14.438 14.4983 14.438 12.0876C14.438 9.6769 12.4837 7.72264 10.073 7.72264C7.66229 7.72264 5.70803 9.6769 5.70803 12.0876C5.70803 14.4983 7.66229 16.4526 10.073 16.4526Z"
          fill={colors.hamsterInner}
        />
        <Path
          d="M35.927 16.4526C38.3377 16.4526 40.292 14.4983 40.292 12.0876C40.292 9.6769 38.3377 7.72264 35.927 7.72264C33.5163 7.72264 31.562 9.6769 31.562 12.0876C31.562 14.4983 33.5163 16.4526 35.927 16.4526Z"
          fill={colors.hamsterInner}
        />
        <Path
          d="M23 37.9416C33.1991 37.9416 41.4672 31.5527 41.4672 23.6715C41.4672 15.7904 33.1991 9.40147 23 9.40147C12.8009 9.40147 4.53285 15.7904 4.53285 23.6715C4.53285 31.5527 12.8009 37.9416 23 37.9416Z"
          fill={colors.hamsterMuzzle}
        />
        <Path
          d="M15.1095 20.8175C16.7883 18.3552 18.4672 18.3552 20.146 20.8175M25.854 20.8175C27.5328 18.3552 29.2117 18.3552 30.8905 20.8175"
          stroke={colors.hamsterEye}
          strokeWidth={2.0146}
          strokeLinecap="round"
        />
        <Path
          d="M13.2628 28.708C15.2099 28.708 16.7883 27.6557 16.7883 26.3577C16.7883 25.0596 15.2099 24.0073 13.2628 24.0073C11.3157 24.0073 9.73723 25.0596 9.73723 26.3577C9.73723 27.6557 11.3157 28.708 13.2628 28.708Z"
          fill={colors.hamsterInner}
        />
        <Path
          d="M32.7372 28.708C34.6843 28.708 36.2628 27.6557 36.2628 26.3577C36.2628 25.0596 34.6843 24.0073 32.7372 24.0073C30.7901 24.0073 29.2117 25.0596 29.2117 26.3577C29.2117 27.6557 30.7901 28.708 32.7372 28.708Z"
          fill={colors.hamsterInner}
        />
        <Path
          d="M23 26.1898C23.8345 26.1898 24.511 25.5133 24.511 24.6788C24.511 23.8444 23.8345 23.1679 23 23.1679C22.1655 23.1679 21.4891 23.8444 21.4891 24.6788C21.4891 25.5133 22.1655 26.1898 23 26.1898Z"
          fill={colors.hamsterNose}
        />
        <Path
          d="M17.9635 27.0292C19.4185 28.708 21.0973 28.4842 23 26.3577C24.9027 28.4842 26.5815 28.708 28.0365 27.0292"
          stroke={colors.hamsterOutline}
          strokeWidth={1.0073}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.hamsterMuzzle,
  },
});

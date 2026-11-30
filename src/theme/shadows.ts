import { Platform, type ViewStyle } from 'react-native';

/** Soft purple shadows from the Figma design. */
export const shadows = {
  card: Platform.select<ViewStyle>({
    android: { elevation: 6 },
    default: {
      shadowColor: '#4D1A99',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
    },
  }),
  cardSoft: Platform.select<ViewStyle>({
    android: { elevation: 3 },
    default: {
      shadowColor: '#4D1A99',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
    },
  }),
  segment: Platform.select<ViewStyle>({
    android: { elevation: 4 },
    default: {
      shadowColor: '#4D1A99',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
    },
  }),
  sheet: Platform.select<ViewStyle>({
    android: { elevation: 10 },
    default: {
      shadowColor: '#4D1A99',
      shadowOffset: { width: 0, height: -6 },
      shadowOpacity: 0.25,
      shadowRadius: 24,
    },
  }),
  nav: Platform.select<ViewStyle>({
    android: { elevation: 12 },
    default: {
      shadowColor: '#4D1A99',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
  }),
  button: Platform.select<ViewStyle>({
    android: { elevation: 8 },
    default: {
      shadowColor: '#7C3AED',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.4,
      shadowRadius: 8,
    },
  }),
  fab: Platform.select<ViewStyle>({
    android: { elevation: 20 },
    default: {
      shadowColor: '#7C3AED',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.45,
      shadowRadius: 8,
    },
  }),
} as const;

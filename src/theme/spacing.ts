/** Spacing, corner radii and layout sizes from AGENTS.md section 4. */
export const spacing = {
  xxs: 2,
  xs: 4,
  micro: 6,
  sm: 8,
  tight: 10,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  huge: 32,
  giant: 36,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  row: 18,
  pill: 20,
  card: 28,
  fab: 30,
  sheet: 36,
} as const;

export const layout = {
  screenPadding: 20,
  authPadding: 24,
  inputHeight: 56,
  tabBarHeight: 80,
  fabSize: 60,
  tabIconSize: 22,
  tabItemWidth: 64,
} as const;

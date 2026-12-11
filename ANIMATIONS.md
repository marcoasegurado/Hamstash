# Hamstash: Animation & Transition Guidelines

> **For AI coding agents (Claude Code, Copilot, Cursor, Opencode, etc.):**
> Read this file before adding or changing any animation, transition, or motion in this project. Follow these rules exactly. If a rule conflicts with a direct request from the user, the user's request wins.

---

## 1. Goal

Make Hamstash feel smooth and modern, like today's polished mobile apps. Animations should be **subtle, fast, and purposeful**. They help users understand what changed. They are never decoration for its own sake.

---

## 2. Tech stack (do not change)

| Tech | Role |
| --- | --- |
| React 19 | UI framework |
| React Native 0.88 | Mobile app development |
| Expo SDK 58 | Mobile development and tooling |
| TypeScript 6 | Language (all new code must be typed) |
| Expo Router | Navigation and screen routing |
| Supabase | Backend, database, and auth |
| React Native Web | Web support |

The app runs on **iOS, Android, and web**. Every animation must work on all three, or degrade gracefully.

---

## 3. Allowed libraries

Use these, in this order of preference:

1. **`react-native-reanimated`**: default choice for all animations (entering/exiting, layout, press feedback, shared values, springs).
2. **`react-native-gesture-handler`**: for swipe, drag, and long-press gestures. Pairs with Reanimated.
3. **`lottie-react-native`**: only for small illustrations (success checkmarks, empty states, loaders). Source free animations from LottieFiles.
4. **`@shopify/react-native-skia`**: only for advanced visual effects, and only if the user asks.

Install with Expo's installer so versions match the SDK:

```bash
npx expo install react-native-reanimated react-native-worklets
```

No extra Babel configuration is needed. `babel-preset-expo` sets up the Reanimated plugin automatically.

### Do NOT use

- Web-only libraries: **Motion / Framer Motion, GSAP, Magic UI, Aceternity UI, Uiverse, Animate.css**. They depend on the DOM and will break on native.
- The old core `Animated` API from `react-native` for new code (use Reanimated instead).
- CSS transitions or keyframes as the main animation method.
- Any new animation library without asking the user first.

---

## 4. Motion rules

### Timing

| Use case | Duration |
| --- | --- |
| Press feedback (buttons, cards) | 80 to 150 ms |
| Small UI changes (toggles, fades, list items) | 150 to 250 ms |
| Modals, sheets, screen-level movement | 250 to 350 ms |
| Anything longer than 400 ms | Avoid, unless the user asks |

### Easing

- **Entering** elements: ease-out (`Easing.out(Easing.cubic)`).
- **Exiting** elements: ease-in (`Easing.in(Easing.cubic)`).
- **Moving or resizing** elements: ease-in-out, or a spring.
- Prefer **springs** (`withSpring`) for anything that feels physical: dragging, bouncing back, press release. Use damped, subtle springs and avoid wobbly ones.

### What to animate

- Prefer cheap, GPU-friendly properties: **`opacity`, `transform` (`translate`, `scale`, `rotate`)**.
- Avoid animating `width`, `height`, `top`, `left`, `margin`, or `padding` unless using Reanimated layout animations.
- Keep movement small: usually 8 to 24 px of translation and scale between 0.95 and 1.05.
- Stagger list items by 30 to 60 ms each. Cap stagger at roughly the first 8 to 10 items so long lists don't feel slow.

---

## 5. Required patterns

### 5.1 Entering / exiting elements

```tsx
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

<Animated.View
  entering={FadeInDown.duration(220)}
  exiting={FadeOut.duration(150)}
  layout={LinearTransition}
>
  {/* content */}
</Animated.View>
```

Use this for list items being added or removed, cards appearing, banners, and toasts.

### 5.2 Press feedback (buttons and tappable cards)

Every tappable element should react to touch with a small scale and a spring back.

```tsx
import { Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PressableScale({ children, ...props }: React.ComponentProps<typeof Pressable>) {
  const scale = useSharedValue(1);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...props}
      style={[style, props.style as object]}
      onPressIn={() => {
        scale.value = withTiming(0.97, { duration: 90 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 15, stiffness: 220 });
      }}
    >
      {children}
    </AnimatedPressable>
  );
}
```

Create this once as a shared component and **reuse it**. Do not copy-paste press animation logic into every screen.

### 5.3 Screen transitions (Expo Router)

Use the Stack's built-in `animation` option for screen transitions:

```tsx
import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        animation: 'slide_from_right', // or 'fade' for tab-like screens
      }}
    >
      <Stack.Screen name="modal" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
```

- Use `slide_from_right` for drilling into details, `slide_from_bottom` for modals, and `fade` for same-level switches.
- Expo SDK 58 also has an **experimental** navigation transitions feature in Expo Router. Do **not** enable it unless the user asks.

---

## 6. Accessibility: reduced motion (required)

Respect the user's "Reduce Motion" system setting.

- Use Reanimated's `useReducedMotion()` or `ReducedMotionConfig` where motion is non-trivial.
- When reduced motion is on, replace movement (slide, scale, bounce) with a simple fade, or no animation at all.
- Never rely on animation alone to communicate state. Keep text, color, or icon changes too.

---

## 7. Performance rules

- Run animations on the UI thread: use Reanimated shared values and `useAnimatedStyle`. Do not drive animations with `useState` or `setInterval`.
- Do not animate large lists item by item without limits. For long lists, animate only newly added or removed items, and use `FlashList` or `FlatList` properly.
- Do not start many simultaneous animations on one screen.
- Clean up: avoid leaving looping animations running when a screen is not visible.
- Test on a real mid-range Android device when possible, not just a simulator.

---

## 8. Web (React Native Web) notes

- Reanimated works on web, but test every new animation in the browser.
- Do not use APIs that only exist on native without a fallback.
- Hover effects (web only) may use `Pressable`'s `hovered` state, but keep them subtle and never required for functionality.

---

## 9. Code organization

- Put reusable animated components (e.g. `PressableScale`, `FadeInView`, `AnimatedListItem`) in a shared components folder, following the project's existing structure.
- Keep timing and easing values in **one shared constants file** (e.g. `animation.ts` with `DURATION.fast`, `DURATION.normal`, `EASING.out`) instead of hard-coding numbers across screens.
- Before adding a new animation, **check whether a shared component or constant already exists** and reuse it.
- Match the existing code style, naming, and TypeScript conventions of the repo.

### Motion tokens (source of truth)

`src/theme/animation.ts` holds the values from the Figma *Motion Guidelines — The Larder* page:

| Token | Value | Use |
| --- | --- | --- |
| `DURATION.feedback` | 120 ms | Press feedback |
| `DURATION.micro` | 180 ms | Toggles, chips, selections |
| `DURATION.standard` | 220 ms | Fades, amounts, lists, sheets |
| `DURATION.navigation` | 260 ms | Page transitions |
| `DURATION.expressive` | 360 ms | Mascot moods and deliberate beats |
| `EASING.enter` | `cubic-bezier(0.22, 1, 0.36, 1)` | Decelerate into place |
| `EASING.exit` | `cubic-bezier(0.4, 0, 1, 1)` | Accelerate away |
| `EASING.move` | `cubic-bezier(0.2, 0, 0, 1)` | Travel and crossfades |

Older aliases (`fast`, `normal`, `slow`, `progress`, `out`, `in`, `inOut`) still point at these values.

### Shared motion primitives

| Component / hook | Recipe |
| --- | --- |
| `PageTransition` | 260 ms fade with a 16 px horizontal slide; pages only |
| `MotionSheet` | 220 ms enter with a 20–24 px rise and a 120 ms backdrop |
| `AnimatedValue` | 220 ms crossfade + 6 px shift for financial values |
| `AnimatedAmount` | Amount wrapper built on `AnimatedValue` |
| `AnimatedListItem` | Staggered fade/slide for list rows (first 8 only) |
| `PressableScale` | 120 ms press feedback, spring release |
| `useMotion()` | Returns `duration()` / `distance()`; both fall back to 120 ms / 0 under reduced motion |

Prefer these over new one-off animations.

---

## 10. Checklist before finishing any animation task

- [ ] Uses Reanimated (or an allowed library), with no web-only libraries
- [ ] Duration and easing follow Section 4
- [ ] Animates `opacity` or `transform` where possible
- [ ] Reduced motion is respected
- [ ] Works on iOS, Android, and web (or degrades gracefully)
- [ ] Reuses shared components and constants instead of duplicating logic
- [ ] Fully typed in TypeScript with no `any` added
- [ ] Did not change the tech stack or add new dependencies without asking

---

## 11. Inspiration and reference (free)

- Reanimated docs: https://docs.swmansion.com/react-native-reanimated/
- Expo docs: https://docs.expo.dev
- LottieFiles (free animations): https://lottiefiles.com
- Mobbin, Dribbble, and Behance for seeing motion in real modern apps
- William Candillon's "Can it be done in React Native?" (YouTube) for advanced effects
- Material Design motion guidelines and Apple Human Interface Guidelines for timing and easing principles

import { PlaceholderNote, ScreenPlaceholder } from '@/components/screen-placeholder';

/** Placeholder — the real Settings screen is Step 11. */
export default function SettingsScreen() {
  return (
    <ScreenPlaceholder title="Settings" subtitle="Your account and allowance.">
      <PlaceholderNote>
        Account email, allowance settings and logout arrive in Step 11.
      </PlaceholderNote>
    </ScreenPlaceholder>
  );
}

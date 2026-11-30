import { PlaceholderNote, ScreenPlaceholder } from '@/components/screen-placeholder';

/** Placeholder — the real Home screen is Step 10. */
export default function HomeScreen() {
  return (
    <ScreenPlaceholder title="Hi there!" subtitle="Here’s your allowance today.">
      <PlaceholderNote>
        Your allowance card, income and expense summaries and recent transactions arrive in Step
        10.
      </PlaceholderNote>
    </ScreenPlaceholder>
  );
}

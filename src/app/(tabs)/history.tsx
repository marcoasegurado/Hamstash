import { PlaceholderNote, ScreenPlaceholder } from '@/components/screen-placeholder';

/** Placeholder — the real History screen is Step 9. */
export default function HistoryScreen() {
  return (
    <ScreenPlaceholder title="History" subtitle="Every expense and income, grouped by day.">
      <PlaceholderNote>
        The transaction list, filter pills and month navigator arrive in Step 9.
      </PlaceholderNote>
    </ScreenPlaceholder>
  );
}

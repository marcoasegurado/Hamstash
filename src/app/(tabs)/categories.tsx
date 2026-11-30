import { PlaceholderNote, ScreenPlaceholder } from '@/components/screen-placeholder';

/** Placeholder — the real Categories screen is Step 7. */
export default function CategoriesScreen() {
  return (
    <ScreenPlaceholder title="Categories" subtitle="Sort your spending your way.">
      <PlaceholderNote>
        Default and custom categories, with add, edit and delete, arrive in Step 7.
      </PlaceholderNote>
    </ScreenPlaceholder>
  );
}

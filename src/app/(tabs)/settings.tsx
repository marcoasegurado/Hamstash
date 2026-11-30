import { LogOut } from 'lucide-react-native';

import { PlaceholderNote, ScreenPlaceholder } from '@/components/screen-placeholder';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { colors } from '@/theme';

/** Placeholder — the real Settings screen is Step 11. */
export default function SettingsScreen() {
  const { signOut } = useAuth();

  return (
    <ScreenPlaceholder title="Settings" subtitle="Your account and allowance.">
      <PlaceholderNote>
        Account email, allowance settings and logout arrive in Step 11. For now, use the button
        below to test logging out.
      </PlaceholderNote>
      <Button
        label="Log out"
        onPress={() => {
          void signOut();
        }}
        rightIcon={<LogOut size={18} color={colors.white} strokeWidth={2.25} />}
      />
    </ScreenPlaceholder>
  );
}

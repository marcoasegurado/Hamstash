import {
  Bike,
  BookOpen,
  Bus,
  Car,
  Cat,
  Coffee,
  Dumbbell,
  Ellipsis,
  Film,
  Gamepad2,
  Gift,
  GraduationCap,
  Headphones,
  Heart,
  House,
  Pizza,
  Plane,
  Scissors,
  Shirt,
  ShoppingBag,
  Smartphone,
  Stethoscope,
  Utensils,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';

/**
 * Icons a category can use. The keys are what we store in `categories.icon`,
 * so never rename an existing key — only add new ones.
 */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  bus: Bus,
  'book-open': BookOpen,
  smartphone: Smartphone,
  'shopping-bag': ShoppingBag,
  'gamepad-2': Gamepad2,
  ellipsis: Ellipsis,
  coffee: Coffee,
  pizza: Pizza,
  gift: Gift,
  headphones: Headphones,
  dumbbell: Dumbbell,
  heart: Heart,
  plane: Plane,
  shirt: Shirt,
  cat: Cat,
  house: House,
  wallet: Wallet,
  car: Car,
  bike: Bike,
  'graduation-cap': GraduationCap,
  stethoscope: Stethoscope,
  scissors: Scissors,
  film: Film,
};

export type CategoryIconChoice = {
  key: string;
  label: string;
};

/** Picker order — the first seven match the default categories. */
export const CATEGORY_ICON_CHOICES: CategoryIconChoice[] = [
  { key: 'utensils', label: 'Food' },
  { key: 'bus', label: 'Transport' },
  { key: 'book-open', label: 'School' },
  { key: 'smartphone', label: 'Phone' },
  { key: 'shopping-bag', label: 'Shopping' },
  { key: 'gamepad-2', label: 'Fun' },
  { key: 'ellipsis', label: 'Other' },
  { key: 'coffee', label: 'Coffee' },
  { key: 'pizza', label: 'Pizza' },
  { key: 'gift', label: 'Gift' },
  { key: 'headphones', label: 'Music' },
  { key: 'dumbbell', label: 'Fitness' },
  { key: 'heart', label: 'Health' },
  { key: 'plane', label: 'Travel' },
  { key: 'shirt', label: 'Clothes' },
  { key: 'cat', label: 'Pets' },
  { key: 'house', label: 'Home' },
  { key: 'wallet', label: 'Money' },
  { key: 'car', label: 'Car' },
  { key: 'bike', label: 'Bike' },
  { key: 'graduation-cap', label: 'Studies' },
  { key: 'stethoscope', label: 'Medical' },
  { key: 'scissors', label: 'Haircut' },
  { key: 'film', label: 'Movies' },
];

/** Unknown keys fall back to the "Others" dots instead of crashing. */
export function iconForCategory(icon: string | null | undefined): LucideIcon {
  if (!icon) return Ellipsis;
  return CATEGORY_ICONS[icon] ?? Ellipsis;
}

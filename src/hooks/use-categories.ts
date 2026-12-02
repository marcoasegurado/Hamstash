import { useCallback, useEffect, useRef, useState } from 'react';

import { notifyDataChanged } from '@/lib/data-events';
import { supabase } from '@/lib/supabase';
import type { Category } from '@/types/models';

import { useAuth } from './use-auth';

export type CategoryInput = {
  name: string;
  /** Icon key stored in the database, e.g. "utensils". */
  icon: string;
  /** Accent colour, e.g. "#EA580C". */
  color: string;
};

export type CategoryMutationResult = {
  error: string | null;
  category?: Category | null;
};

type UseCategoriesResult = {
  categories: Category[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  addCategory: (input: CategoryInput) => Promise<CategoryMutationResult>;
  updateCategory: (id: string, input: CategoryInput) => Promise<CategoryMutationResult>;
  deleteCategory: (id: string) => Promise<CategoryMutationResult>;
  refetch: () => Promise<void>;
  /** Reloads without the full-screen spinner, for focus-driven refreshes. */
  refresh: () => Promise<void>;
};

const LOAD_ERROR = 'Could not load your categories. Try again in a moment.';
const SAVE_ERROR = 'Could not save the category. Try again in a moment.';
const DELETE_ERROR = 'Could not delete the category. Try again in a moment.';
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function validate(input: CategoryInput): string | null {
  const name = input.name.trim();
  if (!name) return 'Give the category a name.';
  if (name.length > 30) return 'Keep the name under 30 characters.';
  if (!input.icon.trim()) return 'Pick an icon for the category.';
  if (!COLOR_PATTERN.test(input.color)) return 'Pick a colour for the category.';
  return null;
}

/**
 * Lists, creates, edits and deletes categories for the signed-in user.
 * Defaults are seeded by the database trigger when the account is created.
 */
export function useCategories(): UseCategoriesResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A silent refresh can overlap the initial load; only the newest response wins.
  const requestId = useRef(0);

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent ?? false;
      const currentRequest = ++requestId.current;

      if (!userId) {
        setCategories([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      if (!silent) setIsLoading(true);
      setError(null);

      const { data, error: selectError } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: true });

      if (currentRequest !== requestId.current) return;

      if (selectError) {
        console.warn('Loading categories failed:', selectError.message);
        setError(LOAD_ERROR);
        setIsLoading(false);
        return;
      }

      setCategories(data ?? []);
      setIsLoading(false);
    },
    [userId],
  );

  const refresh = useCallback(() => load({ silent: true }), [load]);

  useEffect(() => {
    void load();
  }, [load]);

  const addCategory = useCallback(
    async (input: CategoryInput): Promise<CategoryMutationResult> => {
      if (!userId) return { error: 'You need to be logged in to add a category.' };

      const validationError = validate(input);
      if (validationError) return { error: validationError };

      setIsSaving(true);
      const { data, error: insertError } = await supabase
        .from('categories')
        .insert({
          user_id: userId,
          name: input.name.trim(),
          icon: input.icon.trim(),
          color: input.color,
          is_default: false,
        })
        .select('*')
        .single();
      setIsSaving(false);

      if (insertError) {
        console.warn('Adding a category failed:', insertError.message);
        return { error: SAVE_ERROR };
      }

      setCategories((current) => [...current, data]);
      notifyDataChanged();
      return { error: null, category: data };
    },
    [userId],
  );

  const updateCategory = useCallback(
    async (id: string, input: CategoryInput): Promise<CategoryMutationResult> => {
      if (!userId) return { error: 'You need to be logged in to edit a category.' };

      const validationError = validate(input);
      if (validationError) return { error: validationError };

      setIsSaving(true);
      const { data, error: updateError } = await supabase
        .from('categories')
        .update({
          name: input.name.trim(),
          icon: input.icon.trim(),
          color: input.color,
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select('*')
        .single();
      setIsSaving(false);

      if (updateError) {
        console.warn('Editing a category failed:', updateError.message);
        return { error: SAVE_ERROR };
      }

      setCategories((current) => current.map((item) => (item.id === id ? data : item)));
      notifyDataChanged();
      return { error: null, category: data };
    },
    [userId],
  );

  const deleteCategory = useCallback(
    async (id: string): Promise<CategoryMutationResult> => {
      if (!userId) return { error: 'You need to be logged in to delete a category.' };

      setIsSaving(true);
      // Transactions keep their history: category_id is set to null by the FK.
      const { error: deleteError } = await supabase
        .from('categories')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);
      setIsSaving(false);

      if (deleteError) {
        console.warn('Deleting a category failed:', deleteError.message);
        return { error: DELETE_ERROR };
      }

      setCategories((current) => current.filter((item) => item.id !== id));
      notifyDataChanged();
      return { error: null };
    },
    [userId],
  );

  return {
    categories,
    isLoading,
    isSaving,
    error,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch: () => load(),
    refresh,
  };
}

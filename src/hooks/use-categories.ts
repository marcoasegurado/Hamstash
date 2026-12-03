import { useCallback, useEffect, useRef, useState } from 'react';

import { notifyDataChanged } from '@/lib/data-events';
import { CACHE_KEYS, isNetworkFailure, readCache, writeCache } from '@/lib/offline-cache';
import { supabase } from '@/lib/supabase';
import type { Category } from '@/types/models';

import { useAuth } from './use-auth';

export type CategoryInput = {
  name: string;
  /** Icon key stored in the database, e.g. "utensils". */
  icon: string;
  /** Accent colour, e.g. "#EA580C". */
  color: string;
  /** Optional monthly spending limit; null means no limit. */
  monthlyLimit: number | null;
};

export type CategoryMutationResult = {
  error: string | null;
  category?: Category | null;
};

type UseCategoriesResult = {
  categories: Category[];
  isLoading: boolean;
  isSaving: boolean;
  /** True when the list on screen comes from the offline cache. */
  isOffline: boolean;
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
  if (
    input.monthlyLimit !== null &&
    (!Number.isFinite(input.monthlyLimit) || input.monthlyLimit <= 0)
  ) {
    return 'Enter a monthly limit greater than zero, or leave it blank.';
  }
  return null;
}

/**
 * Lists, creates, edits and deletes categories for the signed-in user.
 * Defaults are seeded by the database trigger when the account is created.
 * The last good list is cached so other screens can still show names offline.
 */
export function useCategories(): UseCategoriesResult {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A silent refresh can overlap the initial load; only the newest response wins.
  const requestId = useRef(0);
  // Mirrors the state so a mutation can cache the new list without waiting for
  // the next render, and without writing inside a state updater.
  const categoriesRef = useRef<Category[]>([]);

  const applyCategories = useCallback(
    (next: Category[]) => {
      categoriesRef.current = next;
      setCategories(next);
      if (userId) void writeCache(userId, CACHE_KEYS.categories, next);
    },
    [userId],
  );

  const load = useCallback(
    async (options?: { silent?: boolean }) => {
      const silent = options?.silent ?? false;
      const currentRequest = ++requestId.current;

      if (!userId) {
        applyCategories([]);
        setError(null);
        setIsOffline(false);
        setIsLoading(false);
        return;
      }

      if (!silent) setIsLoading(true);
      setError(null);

      const cached = await readCache<Category[]>(userId, CACHE_KEYS.categories);

      if (cached && !silent) {
        applyCategories(cached);
        setIsLoading(false);
      }

      const { data, error: selectError } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: true });

      if (currentRequest !== requestId.current) return;

      if (selectError) {
        const offline = isNetworkFailure(selectError);
        console.warn('Loading categories failed:', selectError.message);

        if (offline) {
          if (cached) applyCategories(cached);
          setError(null);
        } else {
          setError(LOAD_ERROR);
        }

        setIsOffline(offline);
        setIsLoading(false);
        return;
      }

      applyCategories(data ?? []);
      setIsOffline(false);
      setIsLoading(false);
    },
    [userId, applyCategories],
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
          monthly_limit: input.monthlyLimit,
        })
        .select('*')
        .single();
      setIsSaving(false);

      if (insertError) {
        console.warn('Adding a category failed:', insertError.message);
        return { error: SAVE_ERROR };
      }

      applyCategories([...categoriesRef.current, data]);
      notifyDataChanged();
      return { error: null, category: data };
    },
    [userId, applyCategories],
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
          monthly_limit: input.monthlyLimit,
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

      applyCategories(
        categoriesRef.current.map((item) => (item.id === id ? data : item)),
      );
      notifyDataChanged();
      return { error: null, category: data };
    },
    [userId, applyCategories],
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

      applyCategories(categoriesRef.current.filter((item) => item.id !== id));
      notifyDataChanged();
      return { error: null };
    },
    [userId, applyCategories],
  );

  return {
    categories,
    isLoading,
    isSaving,
    isOffline,
    error,
    addCategory,
    updateCategory,
    deleteCategory,
    refetch: () => load(),
    refresh,
  };
}

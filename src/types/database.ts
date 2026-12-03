/**
 * Hand-written Supabase types for the tables in supabase/migrations.
 * Regenerate with `supabase gen types typescript` once the schema changes.
 */
export type Database = {
  public: {
    Tables: {
      allowances: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          amount: number;
          received_date: string;
          next_date: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          amount: number;
          received_date: string;
          next_date: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
          amount?: number;
          received_date?: string;
          next_date?: string;
        };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          type: 'expense' | 'income';
          amount: number;
          category_id: string | null;
          date: string;
          note: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          type: 'expense' | 'income';
          amount: number;
          category_id?: string | null;
          date: string;
          note?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
          type?: 'expense' | 'income';
          amount?: number;
          category_id?: string | null;
          date?: string;
          note?: string | null;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          name: string;
          icon: string | null;
          color: string | null;
          is_default: boolean;
          monthly_limit: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          created_at?: string;
          name: string;
          icon?: string | null;
          color?: string | null;
          is_default?: boolean;
          monthly_limit?: number | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          created_at?: string;
          name?: string;
          icon?: string | null;
          color?: string | null;
          is_default?: boolean;
          monthly_limit?: number | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          created_at: string;
          username: string;
        };
        Insert: {
          id: string;
          created_at?: string;
          username: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          username?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      email_for_username: {
        Args: { p_username: string };
        Returns: string | null;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

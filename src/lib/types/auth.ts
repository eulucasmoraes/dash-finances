import type { User as SupabaseUser } from '@supabase/auth-helpers-nextjs';

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  timezone: string;
  currency: string;
  date_format: string;
  notification_preferences: {
    email: boolean;
    push: boolean;
    whatsapp: boolean;
  };
  subscription_plan: 'free' | 'pro' | 'premium';
  subscription_status: 'active' | 'cancelled' | 'expired';
  subscription_expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  auto_categorization: boolean;
  default_account_id?: string;
  backup_frequency: 'daily' | 'weekly' | 'monthly';
  privacy_settings: {
    show_balance: boolean;
    analytics: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface AuthState {
  user: SupabaseUser | null;
  profile: UserProfile | null;
  settings: UserSettings | null;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  full_name: string;
}

export interface ForgotPasswordData {
  email: string;
}
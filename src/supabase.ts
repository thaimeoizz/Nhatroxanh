import { createClient } from '@supabase/supabase-js';
import supabaseConfig from '../supabase-applet-config.json';

const supabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || supabaseConfig.url;
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  supabaseConfig.anonKey;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Thiếu cấu hình kết nối Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

export enum SupabaseOperationType {
  SELECT = 'select',
  INSERT = 'insert',
  UPSERT = 'upsert',
  UPDATE = 'update',
  DELETE = 'delete',
  SYNC = 'sync'
}

export interface SupabaseErrorInfo {
  error: string;
  operationType: string;
  path: string | null;
  code?: string;
  details?: string;
  hint?: string;
}

export function buildSupabaseError(
  error: unknown,
  operationType: SupabaseOperationType,
  table: string
): Error {
  const errObj = error as {
    message?: string;
    code?: string;
    details?: string;
    hint?: string;
  } | null;

  const info: SupabaseErrorInfo = {
    error: errObj?.message || (error instanceof Error ? error.message : String(error)),
    operationType,
    path: `supabase/${table}`,
    code: errObj?.code,
    details: errObj?.details,
    hint: errObj?.hint
  };

  console.error('Supabase Error:', info.operationType, info.path, info.error);
  return new Error(JSON.stringify(info));
}

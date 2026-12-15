import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, hasServiceRoleKey } from './env.js';

export const supabaseAnon: SupabaseClient = createClient(
  env.supabaseUrl,
  env.supabaseAnonKey,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

export const supabaseAdmin: SupabaseClient | null = hasServiceRoleKey
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

export function createUserSupabaseClient(accessToken: string): SupabaseClient {
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    },
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

export function getDbClient(accessToken?: string): SupabaseClient {
  if (supabaseAdmin) return supabaseAdmin;
  if (accessToken) return createUserSupabaseClient(accessToken);
  return supabaseAnon;
}

export function publicStorageUrl(bucket: string, objectPath: string | null | undefined): string | null {
  if (!objectPath) return null;
  if (objectPath.startsWith('http://') || objectPath.startsWith('https://')) return objectPath;
  return `${env.supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
}

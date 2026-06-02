/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

let supabaseInstance: SupabaseClient | null = null;
let activeConfig: SupabaseConfig | null = null;

/**
 * Gets the current configured Supabase credentials.
 * Checks localStorage first (offering immediate user-configurable runtime integration),
 * and falls back to Vite import.meta.env parameters.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  // Check local override first so users can bind their Supabase directly with one-click
  const localUrl = localStorage.getItem("luthers_supabase_url");
  const localKey = localStorage.getItem("luthers_supabase_anon_key");

  if (localUrl && localKey) {
    return { url: localUrl, anonKey: localKey };
  }

  // Fall back to built-in environment variables
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  if (envUrl && envKey && envUrl !== "YOUR_SUPABASE_URL" && envKey !== "YOUR_SUPABASE_ANON_KEY") {
    return { url: envUrl, anonKey: envKey };
  }

  return null;
}

/**
 * Checks if Supabase has been configured.
 */
export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}

/**
 * Retrieves the lazy-initialized Supabase Client.
 * If credentials are not configured, returns null without crashing.
 */
export function getSupabaseClient(): SupabaseClient | null {
  const config = getSupabaseConfig();
  
  if (!config) {
    supabaseInstance = null;
    activeConfig = null;
    return null;
  }

  // If configuration has changed or instance is not created yet, re-initialize
  if (!supabaseInstance || !activeConfig || activeConfig.url !== config.url || activeConfig.anonKey !== config.anonKey) {
    try {
      supabaseInstance = createClient(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true
        }
      });
      activeConfig = config;
    } catch (err) {
      console.error("Erro ao inicializar Supabase client:", err);
      return null;
    }
  }

  return supabaseInstance;
}

/**
 * Saves user credentials to localStorage to allow immediate operational connection.
 */
export function saveSupabaseConfig(url: string, anonKey: string): boolean {
  if (!url || !anonKey) return false;
  
  // Basic validation
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return false;
  }

  localStorage.setItem("luthers_supabase_url", url.trim());
  localStorage.setItem("luthers_supabase_anon_key", anonKey.trim());
  
  // Flush active instance to force re-instantiation
  supabaseInstance = null;
  activeConfig = null;
  return true;
}

/**
 * Erases config from localStorage to revert back to default simulation
 */
export function clearSupabaseConfig(): void {
  localStorage.removeItem("luthers_supabase_url");
  localStorage.removeItem("luthers_supabase_anon_key");
  supabaseInstance = null;
  activeConfig = null;
}

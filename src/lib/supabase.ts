import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let rememberSession =
  window.localStorage.getItem('overlap-auth-remember') !== 'false' &&
  window.sessionStorage.getItem('overlap-auth-remember') !== 'false';
let authStorageKey: string | null = null;

const authStorage = {
  getItem(key: string) {
    authStorageKey = key;
    const storage = rememberSession ? window.localStorage : window.sessionStorage;
    return Promise.resolve(storage.getItem(key));
  },
  setItem(key: string, value: string) {
    authStorageKey = key;
    const storage = rememberSession ? window.localStorage : window.sessionStorage;
    storage.setItem(key, value);
    return Promise.resolve();
  },
  removeItem(key: string) {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
    return Promise.resolve();
  },
};

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          storage: authStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null;

export function setRememberSession(remember: boolean) {
  rememberSession = remember;
  if (authStorageKey) {
    window.localStorage.removeItem(authStorageKey);
    window.sessionStorage.removeItem(authStorageKey);
  }
  window.localStorage.removeItem('overlap-auth-remember');
  window.sessionStorage.removeItem('overlap-auth-remember');
  const selectedStorage = remember ? window.localStorage : window.sessionStorage;
  selectedStorage.setItem('overlap-auth-remember', String(remember));
}

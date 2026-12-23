import {createClient} from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (!url || !anon) console.warn('WorkNaija: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing in .env — app will run in demo/local mode.');
export const supabase = (url && anon) ? createClient(url, anon) : null;
export const isSupabaseReady = !!supabase;

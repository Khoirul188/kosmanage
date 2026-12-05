// Client tanpa sesi login: halaman publik selalu melihat data sebagai pengunjung
import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./env";

export const publicClient = () =>
  createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });

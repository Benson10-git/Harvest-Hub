import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://okllsfyjqhyorytvqyxl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_BnfEP9dhMY36PW99jdrP_A_TlFJU5Hx";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

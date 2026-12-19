import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://vyfbzrqmajketqhxsrky.supabase.co";
const supabaseKey = "sb_publishable_h_Q5ZNhn_dCOz1bbR9iXcw_wpHnRQS2";

export const supabase = createClient(supabaseUrl, supabaseKey);

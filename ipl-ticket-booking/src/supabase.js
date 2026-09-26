import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://cyhlcdbinygsqwzcfkhg.supabase.co";

const supabaseKey = "sb_publishable_ZNYNwu7zm8HGkKqVfg4SBQ_zgFFXvsH";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);

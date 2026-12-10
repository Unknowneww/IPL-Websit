import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://sbrnyznzjdocpvsntwss.supabase.co";

const supabaseKey = "sb_publishable_76b_A2oFyOK0QdEZ1VEeqQ_BRXa2fpz";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);

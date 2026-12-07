
import { createClient } from
  'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://orjvybbbiuvgxfyjdxkv.supabase.co';

const SUPABASE_KEY = 'sb_publishable_AqEE7QOhSrQ8mFtqI68gRg_vIZJnL8V';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);



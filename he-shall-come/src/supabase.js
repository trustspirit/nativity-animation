// The one place this film's pages learn where their shared data lives.
//
// "그가 오시리라" has no Supabase project of its own: it uses the **ministering** project
// (ref hqpnukjnylvyisrhovoo, the ward's ministering app), on purpose, to stay on the free tier.
// Its tables, bucket and policies are made by migrations in that project's repository,
// ~/Workspace/ministering/supabase/migrations/*nativity*.sql, and are pushed from there
// (`supabase db push`). Nothing in this folder creates or changes the database.
//
//   public.nativity_readers   names on the cast sheet (cast.html)
//   public.nativity_takes     latest recorded take per line and part (script.html?role=…)
//   storage nativity-takes    the recordings (private bucket: add and play, never replace or delete)
//
// The publishable key is meant to ship in browser code; what it may do is limited by those
// grants and policies. Never put the service_role or a secret key here.
export const SUPABASE_URL = 'https://hqpnukjnylvyisrhovoo.supabase.co';
export const KEY = 'sb_publishable__-U_224O8aXWVvL9PE2bag_q8vEMlQ6';

// Shared cast sheet: names are kept in a small Supabase table (public.nativity_readers, created by a
// migration in the ministering project) so everyone who opens the page sees the same list.
// The publishable key below is meant to ship in browser code; the table's grants and RLS allow only
// reading the list and setting a name of at most 30 characters on one of the 18 fixed parts.
const URL = 'https://hqpnukjnylvyisrhovoo.supabase.co/rest/v1/nativity_readers';
export const KEY = 'sb_publishable__-U_224O8aXWVvL9PE2bag_q8vEMlQ6';
const headers = { apikey: KEY, 'Content-Type': 'application/json' };

/** { roleKey: name } from the shared table. Rejects when offline or the server refuses. */
export async function fetchSharedReaders() {
  const res = await fetch(`${URL}?select=role,name`, { headers, cache: 'no-store' });
  if (!res.ok) throw new Error(`cast sheet: ${res.status}`);
  return Object.fromEntries((await res.json()).map((r) => [r.role, r.name]));
}

/** Set (or clear, with '') the reader of one part. */
export async function saveSharedReader(role, name) {
  const res = await fetch(URL, { method: 'POST', headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ role, name: name.trim().slice(0, 30) }) });
  if (!res.ok) throw new Error(`cast sheet: ${res.status}`);
}

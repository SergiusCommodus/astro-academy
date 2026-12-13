# Shared "Sign in with Astro" integration plan
Decision (Dec 13): shared account system, same as the other Astro apps. This lane may not read other Astro repos, so the plan is written against what I cannot see:
1. Needed from George: which auth provider/project backs Astro sign in (Supabase project? its URL and publishable key), allowed redirect URLs for the Academy domain, and whether profile tables are shared.
2. Until then: all progress is local (localStorage via src/progress.mjs and src/lessons.mjs); nothing requires a login. Aura gating is a client side invite check only (src/aura.mjs).
3. Once provided: add sign in button, store progress in a per-user table (day completions, lesson completions, assessments) with row level security (user_id = auth.uid()), merge local progress on first login.
4. Aura invite codes should move server side at that point (client side hash check is not real security).

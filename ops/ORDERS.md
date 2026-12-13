# Standing orders for this lane

- Work only inside this project folder. Never touch Astro Social, Astro Orbiter,
  Astro Games or Astro Management repos or folders.
- Work through ops/QUEUE.md top to bottom. Check off each item as completed.
- After every meaningful chunk of work, overwrite ops/STATUS.md with a short
  update, at most 4 lines: DONE, NEXT, BLOCKED (or "none"), NEEDS GEORGE (or
  "none"). Overwrite, do not append.
- An unchecked ops/QUEUE.md item tagged "(needs George)" does not block you
  from stopping cleanly. Only untagged items force you to keep going.

## Current order (Dec 13, 2026, late night, from George directly)
George said "yes" to approving the content as is (12 tracks x 5 lessons,
3 Aura tracks). Mark content/certificate approval resolved in ops/QUEUE.md.

George also said: do everything local for now, meaning skip Supabase/sign-in
wiring entirely for this phase. Keep progress local only (localStorage, as
already built), remove or tag the sign-in wiring item as deferred rather than
blocking, and do not ask for Supabase credentials again unless George brings
up sign-in himself later.

With both of those cleared, there should be no remaining items that need
George. Continue through the rest of ops/QUEUE.md (the correctness pass over
the 12 tracks, and anything else unchecked) on your own, commit and push as
you go.

## Current order (Dec 13, 2026, overnight run, from George directly)
George wants this to run for roughly the next 20 hours unattended, working
through Phases 5 to 8 in ops/QUEUE.md: heavy visual polish on brand, a real
animation pass everywhere, deeper content, then QA. Priority order: Phase 5
and 6 (branding and motion) matter most, do those first and most thoroughly,
then Phase 7 (content depth), then Phase 8 (QA). Keep committing and pushing
in small batches as you go rather than one giant commit at the end, and keep
npm test green after every batch. Do not stop for George's input on anything
in these phases, they are all things you can judge and execute yourself. If
you truly run out of unchecked, unblocked work before 20 hours pass, say so
plainly in STATUS.md rather than inventing busywork.

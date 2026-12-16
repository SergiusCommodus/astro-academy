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

## Standing order, effective Dec 13 2026 23:01, from George directly, overrides anything above until he lifts it
- Do not push to GitHub for any reason: no commit push, no status branch, no
  report. Commit everything locally only, as normal.
- Do not open, update, or merge any pull request.
- Do not trigger any GitHub Actions workflow. If a push would trigger one,
  stop before pushing and tell George instead of pushing.
- Keep running all checks (lint, typecheck, build, tests) locally as before,
  nothing about local verification changes.
- Keep working the current queue exactly as planned, just stop at the point
  where you would normally push. Commit locally, write a short STATUS.md
  update, and wait there.
- When the queue is empty or the current batch is done, say what is ready in
  STATUS.md and wait for George to say when to push everything in one batch.

## Priority addition, Dec 13 2026 23:07, from George directly
George wants real teaching, not guess-the-answer: see Phase 9 in
ops/QUEUE.md. This is a priority, work it alongside or right after the
current task list, do not treat it as optional polish. The standing no-push
order from earlier tonight still applies, commit locally only.

## Current order, Dec 13 2026 23:44, from George directly
George wants 20 hours of content work, lanes running unattended. Work
Phase 10 in ops/QUEUE.md top to bottom. Commit in small batches as you go,
keep npm test and the content validator green after every batch. Do not stop
for George's input on anything in Phase 10, it is all content you can judge
and build yourself using the existing approved lessons as the format and
depth bar. If you truly run out of unchecked, unblocked work before 20 hours
pass, say so plainly in STATUS.md rather than inventing busywork.

The standing no-push order from earlier tonight is still in effect and is
not lifted by this order: commit locally only, no GitHub push, no pull
request, no Actions trigger. Stop before any push and wait for George.

## Current order, Dec 14 2026 11:50, from George directly
George wants a longer unattended run, several hours, not minutes. Phase 10
finished fast because 16 content agents ran in parallel on independent
files; that was correct behavior, not a bug. Work Phase 11 in
ops/QUEUE.md top to bottom. Where tasks are independent (separate tracks,
separate muscles), parallelize freely. Where a task depends on content
written earlier in this same phase (review quizzes need their track's
lessons first), do it after, not alongside. Commit in small batches, keep
npm test and the content validator green after every batch. Do not stop for
George's input on anything in Phase 11.

The standing no-push order from Dec 13 2026 23:01 is still in effect and is
not lifted by this order: commit locally only, no GitHub push, no pull
request, no Actions trigger. Stop before any push and wait for George.

## Current order, Dec 14 2026 23:36, from George directly
George wants a 72 hour run: polish, animation, games, theme, and fact
checking, not another content volume push. Work Phase 12 in ops/QUEUE.md
top to bottom. Most of this is a build-look-refine loop in the browser, not
parallel file writing; do not rush it to look fast the way Phase 10 and 11
did. Judge the animation and theme work by eye, screenshot before and
after, and only move to the next screen once it genuinely looks
professional. Do not stop for George's input on anything in Phase 12.

The standing no-push order from Dec 13 2026 23:01 is still in effect and is
not lifted by this order: commit locally only, no GitHub push, no pull
request, no Actions trigger. Stop before any push and wait for George.

## Current order, Dec 15 2026 10:44, from George directly
George wants a full review: fix every bug, make sure everything looks
polished and reads correctly, re-check all content. Work Phase 13 in
ops/QUEUE.md top to bottom. Keep the browser pane visible this time for
the motion review, a hidden pane throttles animation and cannot be judged
in real time, that was the gap left in Phase 12. Treat this as a quality
bar pass, not a race; it is fine if it takes a while. Do not stop for
George's input on anything in Phase 13.

The standing no-push order from Dec 13 2026 23:01 is still in effect and is
not lifted by this order: commit locally only, no GitHub push, no pull
request, no Actions trigger. Stop before any push and wait for George.

## Current order, Dec 15 2026, from George directly (approved via question)
George approved the distractor rewrite: work Phase 14 in ops/QUEUE.md.
Rewrite the guessable check questions found in Phase 13, add a validator
guard so it cannot regress, keep tests green. Do not stop for George's
input on anything in Phase 14.

The standing no-push order from Dec 13 2026 23:01 is still in effect and is
not lifted by this order: commit locally only, no GitHub push, no pull
request, no Actions trigger. Stop before any push and wait for George.

## Current order, Dec 15 2026 22:04, from George directly
George wants to keep going: a real spaced-review system, two more games
tied to real content, finishing the content read-through properly, and
general polish on first-run states. Work Phase 15 in ops/QUEUE.md top to
bottom. Do not stop for George's input on anything in Phase 15.

The standing no-push order from Dec 13 2026 23:01 is still in effect and is
not lifted by this order: commit locally only, no GitHub push, no pull
request, no Actions trigger. Stop before any push and wait for George.

## Current order, Dec 16 2026 00:34, from George directly
George wants a large, 48 hour scoped backlog so the lane has real work
queued and does not stop early. Work Phase 16 in ops/QUEUE.md top to
bottom. Parallelize independent work, but do not rush the judgment items
(the real personal read-through, accessibility, performance, responsive
widths) just to finish fast. If the list is genuinely exhausted before 48
hours, say so plainly in STATUS.md rather than inventing busywork. Do not
stop for George's input on anything in Phase 16.

The standing no-push order from Dec 13 2026 23:01 is still in effect and is
not lifted by this order: commit locally only, no GitHub push, no pull
request, no Actions trigger. Stop before any push and wait for George.

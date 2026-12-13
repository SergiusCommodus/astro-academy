# Astro Academy build queue

## Phase 0: naming and setup
- [ ] Confirm final app name (placeholder: Astro Academy; collides with Astro
      Orbiter's space lesson feature, must resolve before public branding)
- [x] Scaffold repo, README, pull in brand assets from Astro_Brand_Kit.pdf
- [x] Decide hosting (same provider as Astro Social/Orbiter or new)
- [ ] Set up GitHub repo and Actions per the cost rules in ops/ORDERS.md and
      the starter workflow already in .github/workflows/ci.yml

## Phase 1: content model and daily loop
- [x] Design daily session data model: a day has a theme, a vocabulary word,
      a speaking drill, a math or science concept, a business or AI concept,
      and a combined task tying them together
- [x] Build 5 sample days by hand as the content quality bar before bulk content
- [x] Streak and quiz mechanics, local progress tracking

## Phase 2: core app shell
- [x] Web app shell matching Astro brand (dark space theme, Astro mark, icon set)
- [x] Daily session flow: word, drill, concept, combined task, in that order
- [ ] Basic account system (shared Astro sign in vs standalone, ask George)

## Phase 3: course tracks
- [ ] Track unlock logic after N days in one theme
- [ ] Build the speaking and presenting track first as the template for the rest

## Phase 4: recording and feedback (only if George confirms this is in scope)
- [ ] Decide scope: text only self assessment for v1, or basic recording with
      filler word and pacing feedback
- [ ] If recording: lightweight client side analysis first, no heavy backend ML

## Open questions for George
- [ ] Final name
- [ ] Monetization: free under Astro, or its own pricing
- [ ] Shared "Sign in with Astro" or standalone accounts
- [ ] Who authors the first content batch: George reviews drafts, or writes it himself
- [ ] Is recording and speech analysis in scope for v1 or later
- [ ] Repo visibility: public or private

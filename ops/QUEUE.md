# Astro Academy build queue

## Decisions locked in (Dec 13, 2026)
- Name: Astro Academy, kept despite colliding with Astro Orbiter's internal
  space lesson feature. George needs to rename that Orbiter feature separately,
  not part of this project, do not touch Orbiter files from this lane.
- Learning mode: user chooses daily habit style or dive in deep, their call,
  the app should not force one structure on everyone.
- Mini games: woven into every segment, not just the daily habit loop. George
  will supply plugins or tools for building the games, ask him for these
  before building game infrastructure from scratch.
- Memory and multitasking training: both generic brain training exercises and
  versions applied to real work or daily life situations.
- Monetization: free under the Astro umbrella, no separate pricing for now.
- Sign in: shared "Sign in with Astro" account system, same as the other apps.
- Platform: web only for launch, matching Astro Social and Astro Orbiter.
- Certificates: a simple George approved completion certificate per Field
  Track, not an accredited credential. Relies on word of mouth and the Astro
  brand, not formal recognition.
- Content: AI generated at scale from day one, no manual authorship bottleneck,
  but spot check early batches for quality before generating in bulk.
- Aura: invite only access via a code for now, not public and not paid.

## Segments

### 1. Daily Core (always available, the habit loop)
Vocabulary, speaking and presenting (pacing, filler words, kept separate from
Aura), memory improvement, multitasking, financial literacy and budgeting,
stock market basics. Mini games woven throughout.

### 2. Knowledge Tracks (dive in anytime, course library)
Space, U.S. history, business, human anatomy (exam level depth: origins,
insertions, actions, nerves, bony landmarks, aimed at PT, medical and fitness
professionals studying), deeper financial literacy. Mini games woven in.

### 3. Field Tracks (pick your profession, build all of these for launch)
Physical therapy/health, dentistry, medicine, accounting, business and
operations, government/defense, general office. Each track teaches how to use
AI and prompt writing for that specific field plus staying current in it.
Ends in a George approved completion certificate.

### 4. Aura (invite only, gated by code)
Full personal styling system (color, wardrobe, grooming), fitness (generic
content, not tied to George's own training plan), confidence and presence
essentials. Kept fully separate from the Daily Core speaking pillar.

## Phase 0: naming and setup
- [x] Scaffold repo, README, pull in brand assets from Astro_Brand_Kit.pdf
- [x] Decide hosting (same provider as Astro Social/Orbiter or new)
- [x] Set up GitHub repo and Actions per the cost rules in ops/ORDERS.md and
      the starter workflow in .github/workflows/ci.yml
- [x] Shared Astro sign in integration plan

## Phase 1: Daily Core
- [x] Data model for a daily session: theme, vocabulary word, speaking drill,
      math/finance/stock concept, combined task tying pieces together
- [x] Mode switch: daily habit view vs dive in / browse view
- [x] Build 5 sample days by hand as the quality bar before bulk AI generation
- [x] Streak and quiz mechanics, local progress tracking
- [x] First mini game prototype (plain canvas, George confirmed Dec 13) (ask George for the game building plugins
      before building this from scratch)

## Phase 2: Knowledge Tracks
- [x] Track structure and progress tracking, separate from the daily loop
- [x] Space track
- [x] U.S. history track
- [x] Business track
- [x] Human anatomy track at exam level depth
- [x] Deeper financial literacy track

## Phase 3: Field Tracks (all professions for launch)
- [x] Shared Field Track template (content structure, AI/prompt writing module,
      certificate generation) built once, reused per field
- [x] Physical therapy / health
- [x] Dentistry
- [x] Medicine
- [x] Accounting
- [x] Business and operations
- [x] Government / defense
- [x] General office / any job

## Phase 4: Aura (invite only)
- [x] Invite code gate mechanism
- [x] Full personal styling system content (color, wardrobe, grooming)
- [x] Generic fitness content
- [x] Confidence and presence essentials

## Still open, ask George if it blocks progress
- [ ] Exact invite code distribution mechanism for Aura (who generates codes,
      how George hands them out)
- [x] (added by default, remove if unwanted) Whether the human anatomy track needs any disclaimer given its exam
      level depth (not medical advice, study aid only)

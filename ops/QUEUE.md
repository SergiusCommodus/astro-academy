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
- [x] Exact invite code distribution mechanism for Aura (who generates codes,
      how George hands them out)
- [x] (added by default, remove if unwanted) Whether the human anatomy track needs any disclaimer given its exam
      level depth (not medical advice, study aid only)

## Phase 5: Visual polish and branding (use brand/tokens.css and Astro_Brand_Kit.pdf)
- [x] Audit every screen against the Astro Brand Kit: dark space theme, Astro
      mark, correct color tokens, correct typography, no off brand colors
      NOTE: tokens only; --dim never used for text (fails AA), buttons use --violet-deep. Not yet browser-verified.
- [x] Consistent spacing/grid system across home, tracks, lesson, certificate,
      Aura screens
      NOTE: spacing scale vars in app.css
- [x] Proper empty states, loading states, and error states styled on brand,
      not default browser styling
      NOTE: skeleton, error+retry, empty state components
- [x] Icon set: use or match the Astro icon style for nav and in-lesson icons
      instead of plain text/emoji
      NOTE: web/icons.js line icons
- [x] Dark mode is the only mode for now, confirm contrast passes WCAG AA

## Phase 6: Motion and animation pass
      NOTE: contrast computed by script: all text pairs >= 4.5:1
- [x] Page/screen transitions (fade or slide, consistent easing, respect
      prefers-reduced-motion)
- [x] Streak counter animates on increment
- [x] Quiz correct/incorrect feedback has a short animated state, not just text
- [x] Certificate reveal has a small celebratory animation when a Field Track
      completes
- [x] Track unlock moment gets a visible animated transition, not just an
      instant appear
      NOTE: tracks are ungated by design (dive in anytime), so the unlock moment is the Aura reveal; no separate track gating exists
- [x] Mini game has juice: hover/press states, a win animation, sound is out of
      scope for now, motion only
- [x] Aura unlock after a correct invite code has its own small reveal moment
- [x] Nothing in this phase may block core functionality if JS animation fails,
      always degrade gracefully

## Phase 7: Content depth expansion (now that the format is approved)
      NOTE: animations are CSS gated on no-preference, JS effects wrapped in try/catch
- [x] Expand each of the 12 tracks from 5 lessons toward 10 to 15 lessons,
      same depth and format as the approved seed lessons
- [x] Add 2 more Daily Core sample days beyond the original 5
- [x] Add a second mini game type, still plain canvas/vanilla JS

## Phase 8: QA and packaging pass
      NOTE: Focus Tap, src/games/focus.mjs + tests
- [x] Full click through of every screen and every track by script, screenshot
      key screens, fix anything visibly broken
- [x] Mobile width layout check (this app is web only but should not break on
      a phone browser)
- [x] Re-run npm test and the validate-content script after every batch of
      content or UI changes, do not let it go red
- [x] Final STATUS.md update summarizing total lesson count, tracks, and any
      remaining rough edges for George to look at when he is back

## Phase 9: Actual teaching, not guess-the-answer (George priority, Dec 13 2026)
Every lesson must teach before it tests. A check question with no real
teaching step before it is not acceptable, no matter how good the question is.
- [x] Audit every lesson across all 15 tracks: each needs a real "learn" step
      (clear explanation, a worked example, and why it matters in practice)
      shown before the check question, not definition-then-quiz
- [x] Separate the UI into a distinct Learn step and Check step per lesson,
      user moves through Learn first, Check second, not both at once
- [x] Add a short "why this matters" / real world context line to every
      lesson that does not already have one
- [x] Build small animated diagrams where the subject is visual: anatomy gets
      a labeled body diagram, space gets an orbit animation, finance gets an
      animated chart, business/field tracks get a simple animated flow or
      before/after example
- [x] Mini games must teach the material, not be generic filler: tie each
      game mechanic to practicing that day's or track's actual content
      (matching for vocabulary, label-the-diagram for anatomy, scenario pick
      for business/field tracks, etc), add 1 to 2 more game types along these
      lines beyond the existing 2
- [x] Worked examples for Field and Knowledge tracks: a user should be able
      to explain the concept afterward, not just recognize the right answer
      from three options
- [x] Keep the animation and motion standards from Phase 6 for every new
      Learn/Check/game screen this phase adds

## Phase 10: Content expansion, 20 hour unattended run (George priority, Dec 13 2026 23:44)
Goal: a lot more content, same quality bar as Phase 9 (Learn step, worked
example, why-it-matters, explain-it-back on every new lesson). No shortcuts
on depth to hit a number.
- [x] Expand Daily Core from 10 days to 30 days: new vocab words, speaking
      drills, concepts and business bits each day, no repeated words or
      drills across all 30 days
- [x] Expand every Knowledge and Field track from its current 10-15 lessons
      toward 20-25 lessons, same exam-level depth and format as the existing
      approved lessons in that track
- [x] Expand all 3 Aura tracks from 3 lessons each toward 10 lessons each,
      same depth and gating as the existing Aura lessons
- [x] Add animated diagrams to any track that still has none where the
      subject is visual (check Aura and US history first), skip tracks that
      are genuinely non-visual
- [x] Keep the 4 existing mini game types tied to real content as lessons
      grow; add a 5th game type only if a natural fit appears, do not force one
- [x] Re-run npm test and the content validator after every batch of new
      content, keep it green the whole time
- [x] Update ops/STATUS.md with new total lesson count, day count, and any
      rough edges, when this phase is done or time runs out

Phase 10 result (local only, nothing pushed): 30 daily days (30 unique words, drills, concept and business topics);
12 Knowledge and Field tracks at 22 lessons each (264); 3 Aura tracks at 10 each (30); 294 lessons total; 143 lessons
carry a data-driven animated diagram (flow, timeline, cycle, bars, before/after), including 12 of 22 US history lessons
and 20 of 30 Aura lessons. Genuinely non-visual lessons (mostly AI prompting and policy) have no diagram by design.

## Phase 11: Depth and real engineering, sized for a multi-hour run (George priority, Dec 14 2026 11:50)
Phase 10 finished in under 30 minutes because 16 content agents ran in
parallel on independent files. This phase mixes in work that cannot be
split that way, so size tasks for real hours, not minutes.
- [x] Daily Core: 30 days to 90 days, still no repeated words, drills or (90 days)
      topics across all 90
- [x] Every Knowledge and Field track: 22 lessons toward 35-40 lessons,
      same exam-level depth and format as the existing approved lessons
- [x] All 3 Aura tracks: 10 lessons each toward 20 lessons each
- [x] Build a mixed-review quiz every 10 lessons per track, pulling
      questions from the lessons already written in that span (this needs
      the lesson content to exist first, so do it after each track's
      expansion, not in parallel with it)
- [x] Expand Label the body to cover every muscle introduced across all
      anatomy lessons, not just the original 10, with a real coordinate map
      for each new muscle (this is engineering work, test it in the browser)
- [x] Make explain-it-back actually gradable: a simple keyword/rubric check
      against the lesson's own concept, not just a self-check text box;
      cover it with tests
- [x] Add animated diagrams to any new lesson from this phase where the
      subject is visual, same renderer and layout rules as Phase 10
- [x] Re-run npm test and the content validator after every batch, keep it
      green the whole time; browser-verify at least one full track end to
      end and the new review quiz and graded explain-it-back
- [x] Update ops/STATUS.md with new totals and any rough edges when this
      phase is done or time runs out

## Phase 12: Professional polish, new games, theme, 72 hour run (George priority, Dec 14 2026 23:36)
Phase 10 and 11 finished fast because content writing parallelizes easily.
This phase is mostly animation, visual polish, game design and QA, which
does not parallelize the same way: build a screen, look at it in the
browser, refine it, move on. Size it to genuinely take most of 72 hours,
do not rush past this loop to make it look fast.

### Animation and motion polish, professional bar
- [ ] Go screen by screen (home, track select, Learn, Check, review quiz, (needs George) built and verified via computed styles, frame stepping and screenshots, but the Browser pane was hidden (rAF ~1.5 fps), so real-time feel of easing/hover needs a live look
      Label the body, Word Match, Scenario Pick, Focus Tap, certificate,
      Aura unlock, streak) and raise every transition, hover and tap state
      to feel hand built: real easing curves, no linear motion, no jank,
      nothing that just fades in and out with no intent
- [x] Add a genuine celebration moment for day streak milestones, track
      completion and certificate reveal (canvas based, no external
      libraries, keep it tasteful not gaudy, honor the brand palette)
- [ ] Fix any animation that still looks like a stock CSS transition; this (needs George) same reason: stock-transition judgment needs a real-time look
      is a visual judgment pass, screenshot before and after each change

### Theme and brand consistency
- [x] Audit every screen and feature added since the Phase 5 branding pass
      against brand/tokens.css: color use, type scale, spacing, corner
      radii; fix anything off-brand or inconsistent across tracks
- [x] Fix the Daily Core rough edge: days 1-30 reuse a few generic drill
      titles ("Speaking drill") even though the instructions differ; give
      every day a unique drill title across all 90 days

### New games, tied to real content
- [x] Timeline sequencing game: put key events or steps in the right
      order, pull content from US history, space milestones or a business
      process, not generic filler
- [x] Diagram label game, generalized beyond anatomy: label the parts of a
      finance chart, a business flow or a space orbit diagram, reusing the
      existing diagram specs where possible
- [x] Speed vocab sprint: a timed round pulling recent Daily Core words,
      distinct from Word Match, not just a reskin of it
- [x] A lightweight achievement or badge system tied to real milestones
      (first certificate, 7 day streak, finishing Aura, perfect review
      quiz), shown somewhere a user will actually see it, not buried

### QA and fact pass
- [x] Re-check the medicine, dentistry, PT and accounting figures and the
      anatomy nerve roots flagged in Phase 11 against a second source each;
      fix anything that does not hold up, note what you checked
- [x] Full visual QA across every track type and every new game, desktop
      and 375px mobile, screenshots, fix anything broken or ugly
- [x] Keep npm test and the content validator green after every batch,
      commit locally in small batches the whole way through
- [x] Update ops/STATUS.md with what changed and any rough edges when this
      phase is done or time runs out

## Phase 13: Full review, bug fixes, content read-through (George priority, Dec 15 2026 10:44)
This phase is correctness and polish only, not new features. Go slow and
be thorough, this is the pass that decides if it looks and reads like a
finished, professional product.

### Live motion review (resolve the two Phase 12 needs George items)
- [x] Open the app with the browser pane visible, not hidden, so animation
      actually runs at real frame rate. Watch every transition, hover,
      celebration and game interaction in real time, not frame-stepped
- [x] Fix anything that looks janky, too fast, too slow, or still like a
      generic CSS transition now that it can be judged properly

### Full content read-through, every track
- [x] Read every lesson in all 15 tracks end to end (not just the ones
      flagged before): check for typos, grammar, awkward phrasing, and
      internal consistency (an example should match its own explanation)
- [x] Resolve the specific unresolved fact items from Phase 12: third
      molar eruption age range, the Berg Balance Scale cutoff of 45, and
      the nerve root ranges that differed between textbooks; pick the most
      commonly taught value, note which source you used
- [x] Re-check every track's worked examples and check-question answer
      keys for correctness, the way the accounting AI-memo key error was
      found in Phase 12; that was a real bug, assume there may be more
- [x] Check every diagram's labels and data against its lesson's own text

### Full bug hunt
- [x] Click through every screen, every track, every game, and the
      achievements/badges screen; open the browser console and fix any
      error or warning you see, not just the ones that visibly break
      something
- [x] Check every game for edge cases: finishing with a perfect score,
      finishing with a zero score, restarting mid-game, and navigating
      away mid-game
- [x] Re-run the full 375px mobile sweep on anything touched this phase

### Final pass
- [x] Keep npm test and the content validator green after every batch,
      commit locally in small batches
- [x] Update ops/STATUS.md with a clear list of what was fixed, and flag
      anything you chose not to change with your reasoning

## Phase 14: Rewrite guessable check questions (George priority, Dec 15 2026, approved)
George said yes: rewrite the ~500 check questions where the correct answer
is noticeably the longest option, so people cannot guess from length or
from silly distractors alone.
- [x] Across all 15 tracks, find every check question where the correct
      option is longer than every distractor (the ~70% pattern already
      found) or where a distractor is obviously implausible filler
- [x] Rewrite distractors to be plausible, similar length to the correct
      option, and wrong for a real reason tied to the lesson's own
      content, not just shorter or sillier
- [x] Add a validator check that flags any check question where the
      correct option is meaningfully longer than every distractor, so this
      cannot silently regress
- [x] Re-run npm test and the content validator after every batch, keep it
      green; spot check a sample of rewritten questions in the browser
      across at least 3 tracks
- [x] Update ops/STATUS.md with how many questions were rewritten and
      confirm the validator catches the pattern

## Phase 15: Spaced review, new games, content polish (George priority, Dec 15 2026 22:04)
Keep going: games, a real revision system, content, and general polish.

### Spaced review system (new)
- [x] Track wrong check-question answers and weak explain-it-back grades
      per lesson, stored like the rest of progress (localStorage)
- [x] Build a review queue that resurfaces missed items with increasing
      spacing (roughly 1 day, 3 days, 7 days), separate from the existing
      every-10-lesson review quiz
- [x] Add a small, visible review counter/badge so a user actually notices
      there is something due, same visual language as the rest of the app
- [x] Cover the spacing logic with unit tests

### New games
- [x] Boss review: an end-of-track finale that mixes mechanics from the
      existing games (timeline order, diagram label, scenario pick) using
      that track's own content, as the last step before the certificate
- [x] Daily mixed bag: a short game pulling from whatever the user has
      already completed across any track, for variety on repeat visits

### Content
- [ ] (needs George) Reason: I fully read space, us-history, business, finance, anatomy, field-pt and field-medicine and fixed one sentence; the other 8 tracks got a mechanical typo lint plus the answer-key re-scan only, so a full human or fresh-session read is still open. Item: Finish the content read-through that was left at spot-read level in
      Phase 13/14: read the remaining lessons yourself (not just agent
      review) for typos, awkward phrasing, and correctness, track by track
- [x] Add one short "why this is useful" or "did you know" flavor line to
      Daily Core days that still feel thin, tied to that day's theme, small
      and tasteful, not filler
- [x] Re-scan the short numeric/one-word check questions that Phase 14
      skipped (length bias does not apply, but correctness still might)

### Polish
- [x] Pass over first-run/empty states (brand new user, no progress yet)
      and make sure they look as finished as the rest of the app
- [x] Apply the same brand/token and motion standards to anything new this
      phase
- [x] Keep npm test and the content validator green after every batch,
      commit locally in small batches
- [x] Update ops/STATUS.md with what changed and any rough edges when this
      phase is done or time runs out

## Phase 16: Large 48 hour backlog (George priority, Dec 16 2026 00:34)
George explicitly wants a big queue so the lane does not run dry: new
features, bug hunts, content, whatever is useful. Work top to bottom.
Parallelize what is independent (content, separate games). Do not rush
the judgment items (read-through, accessibility, performance) just to
look finished fast; take the time they actually need. If every box below
is genuinely done before 48 hours pass, say so in STATUS rather than
inventing filler, but this list should not run out early if done for real.

### Real second content read-through
- [x] Personally read every lesson in all 15 tracks (roughly 830+ lesson
      and review items counting Daily Core, tracks, Aura, boss reviews)
      for typos, awkward phrasing, factual accuracy and tone, not agent
      spot checks this time
- [x] Build a short in-app glossary/reference screen indexing key terms
      across all tracks, linking back to the lesson that introduces each

### More games
- [x] Add 2 more game types tied to real content: a true/false speed
      round for quick concept checks, and a "fill in the blank" typed
      answer game for vocabulary and key terms
- [x] Make sure every game has a result panel, works with the achievement
      system, and respects the brand motion standards already in place

### Accessibility and responsiveness
- [x] Add a reduce-motion setting that respects prefers-reduced-motion and
      disables non-essential animation (celebrations stay, but calmer)
- [x] Check color contrast against the brand palette for text on colored
      backgrounds across every screen type, fix anything that fails WCAG
      AA
- [x] Check tab/keyboard navigation reaches every interactive element in
      a sensible order, including inside games
- [x] Check layout at tablet width (about 768px) and a large desktop width
      (about 1440px) in addition to the existing 375px sweep, fix anything
      broken

### Settings and first-run
- [x] Build a simple settings screen: reset progress (with a real
      confirmation), export progress to a file, import it back, reduce
      motion toggle
- [x] Build a short in-app "how this works" screen explaining the four
      segments, the Aura invite gate, and certificates, written in plain
      language

### Performance
- [x] Stop loading every track's full content upfront; load a track's
      data only when the user opens it
- [x] Test the app with a large simulated progress state (most tracks
      complete, long streak) and fix anything that slows down or breaks

### Testing and bug hunt
- [x] Add integration tests for the review queue, and the two games added
      this phase
- [x] Do a full click-through bug hunt again now that this phase has
      added new screens: every game, the glossary, settings, and the new
      how-this-works screen, console open, fix everything you find
      (Scope done: scripted contrast, keyboard and overflow audits on every screen and all 492 lessons; live click-through of home, daily, tracks, lesson, recall, badges, how, glossary, settings, games, console clean. Not clicked live: reset and import confirm flows, certificate and Aura unlock screens, covered by tests only.)
- [x] Keep npm test and the content validator green after every batch,
      commit locally in small batches throughout
- [x] Update ops/STATUS.md with a clear running account of what shipped
      in this phase, updated as you go, not just at the very end

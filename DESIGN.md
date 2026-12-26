# สนามเด็กเรียน: design guide

This is the look the owner chose for the site. Follow it for every new page, lesson or feature, so the site stays one piece.
Pictures have their own guide in `tools/ART-STYLE.md`, with the prompt block for the image AI.

## Feel
- **Cute and minimal.** Soft, friendly and calm. Only what a child needs on screen: no extra frames, boxes or repeated labels.
- **Made for a child on an iPad.** Big tap targets (at least 48px, main buttons 52 to 56px). Short Thai sentences. One clear next step on every screen.
- **Skate-park theme.** The boy in the red cap (`shared/img/skate/boy.png`) is the only character; he has fair skin. Chapters are skate-park zones, lessons are stops on the map.
- Check every change at iPad size (820 × 1180) **and** phone size (375 × 812).

## Colours (tokens in `shared/core.css`)
| Token | Use |
|---|---|
| `--bg` #FBF7EC | cream page background |
| `--card` #FFFFFF | boxes, cards, ghost buttons |
| `--line` #ECE3CC | **all outlines and button shadows** |
| `--yellow` #FFCD2E / `--yellow-deep` #E3A700 | main buttons, highlights, and their bottom shadow |
| `--yellow-soft` #FFF1BF | callouts, labels |
| `--ink` #2B2620 | text only |
| `--muted` #6F6656 | hints, small print |
| `--green` / `--blue` / `--orange` | cake slices, as in the textbook |
| chapter colours on the map | ch6 `--red`, ch7 `--yellow-deep`, ch8 `--blue`, ch9 `--green`, ch10 `--pink` (#D9577E); each park picture has its own rim colour to match (ch9 green L-shape, ch10 raspberry oval) |
| `--good` / `--bad` (+ `-soft`) | right / wrong feedback |

There is only a light look; no dark mode.

## Boxes and buttons
- **Never a black outline.** `--ink` is for text, not for borders or shadows.
- **One exception:** the level pill at the top right of every page, home and lessons (level number, EXP bar, "Lv.1 · 0 EXP"), is solid `--ink` with white text and a yellow level circle. The owner wants it dark.
- **Level bar** (what the owner calls it; built in `shared/core.js`, the same on every page) folds to just the yellow level circle in a thick dark ring (the yellow circle keeps its size), right-aligned beside the sound button. It unrolls to the left into the full dark bar, pushing the sound button along, each time a page opens (also on the way back), when tapped and when the child wins EXP (the circle bumps), then folds 5 seconds later. While the mouse rests on it the 5 seconds do not start (they start when it leaves); tapping it while open folds it at once.
- **Second exception:** the scratch-pad toolbar in lessons is dark (#26231F) with white icons, like the drawing tools in the Claude app. The owner asked for this.
- **White box or ghost button:** `background: var(--card); border: 2px solid var(--line); box-shadow: 0 4px 0 var(--line);`. This is the "ดูแผนที่ด่าน" look.
- **Yellow button:** `background: var(--yellow); box-shadow: 0 4px 0 var(--yellow-deep);`, with no border. This is the "เล่นด่าน" look. Use one yellow button per screen, for the main action.
- A box floating over a picture (like the stop card on the map) may add a soft drop shadow: `0 10px 24px rgba(43, 38, 32, .12)`.
- Number badges on the map are coloured pills with a white rim.
- Corners are round: cards 18 to 28px, buttons fully round (999px).
- Pressed state: move down 2 to 3px and shrink the bottom shadow.

## Words and arrows
- **No text arrows** (→ ←) on buttons: write "เล่นด่าน 6.1", not "เล่นด่าน 6.1 →".
- **Direction buttons are round ‹ ›** (`.arrow-btn` in lessons, `.chap-nav .arrow` on the map).
- Lesson tabs are always **1 เนื้อหา · 2 ลองเล่น · 3 ตอบคำถาม**. Every tab ends with a button to the next step.
- Fonts: Mitr for headings, numbers and buttons (`--display`); Anuphan for body text (`--body`).

## Lessons
- Copy the newest lesson of the same chapter and keep the same shape:
  - **เนื้อหา:** about 9 tap-through steps with animated pictures. The cake story runs through chapter 6; chapter 7 paints the skate-park floor (100 tiles = 1) and uses rails, ropes and baht; chapter 8 uses ramps, rails, spotlights and clocks; chapter 9 uses jump boxes, fences and floor tiles.
  - **ลองเล่น:** a hands-on builder, a matching game, then the bottom bar to the quiz.
  - **ตอบคำถาม:** 10 random questions with 4 options each, and stars (5 right = 1 star, 8 = 2, 10 = 3).
- **Quiz rules (owner, 2026-12-26; done for chapter 6, chapters 7 to 9 still to do):**
  - **No question comes back.** The child used to restart until every answer was known by heart. Every question shown is remembered on the device (`drawQuiz` in `core.js`), also after closing the page. `quiz` returns makers (functions), not finished questions; `key` or `review` says what counts as the same question.
  - **Easy to hard.** The round starts easy and ends harder than the old quizzes. `L.round(...kinds)` takes 4 or 5 kinds from easiest to hardest; each maker takes `h` (0 = easy size, 1 = hard size).
  - **Nothing to guess:** always 4 options, and the wrong ones come from likely mistakes. No two-choice questions, and no small pool of fixed facts.
- **Chapter helpers:** a chapter whose lessons share pictures or maths gets `math/p4/ch<N>.js` + `ch<N>.css`, loaded after `shared/core.js`. `ch6.js` (window.F6) holds the fraction maths and answer options of the chapter 6 quizzes. `ch7.js` (window.D7) keeps every decimal as whole thousandths so sums are exact, and draws floor grids, place-value tables, number lines and column sums. `ch8.js` (window.G8) draws lines, rays, segments, angles, the protractor and the clock. `ch9.js` (window.Q9, loaded with `ch8.js` and `ch8.css`) draws rectangles, L shapes, the set-square steps and the dot board, and holds the quick question game. Figures that are compared share one scale (`k`).
- **Decimal point:** Mitr's point is tiny, so decimals are drawn with `dn()` (an orange point, 1.3× size). Never print a decimal as plain text in a big font: 1.5 must not read as 15.
- **Protractor:** inner scale blue (0 on the right), outer scale orange (0 on the left). Lessons say "เลขสีฟ้า (วงใน)" / "เลขสีส้ม (วงนอก)" and a story step with a protractor stacks the picture above the words so the numbers stay readable.
- **Every chapter ends with a โจทย์ปัญหา stop** (`exam: true` in COURSES: 6.8, 7.4, 8.6, 9.5, 10.3): no เนื้อหา or ลองเล่น, just a start card and 20 word problems over the whole chapter, each tagged with the lesson it comes from. Stars: half right = 1 (opens the next chapter), 80% = 2, all = 3. Build it with `L.lesson({ id, exam: { count, intro }, quiz })` (see `math/p4/6-8.html`: 9 easy ones in book order, 8 hard ones in book order, then 3 with two steps; the later chapters are still plain book order). The book has no โจทย์ปัญหา for chapter 8; 8.6 was added at the owner's wish, on the spare quarter pipe of the bowl park. Chapter 10 has none in the book either; 10.3 was added the same way.
- Lessons open in book order. The next one unlocks at 1 star, with the unlock show on the map.
- Before release, bulk-test the quiz: options are all different, exactly one is right, and every right answer is worked out.

## Scratch pad (every lesson)
A round pencil button sits at the bottom right on every screen size: iPad, phone and computer. It opens a see-through layer to write on with a finger, Apple Pencil or mouse. While it is open the page is frozen: no taps, no scrolling, but two fingers can pinch-zoom. The tools are a pen (black, blue or red, in 3 sizes), an eraser (3 sizes), ล้างทั้งหมด and close. The pen button carries a dot in the pen colour and the eraser button a white ring; both grow in 3 steps with the chosen size (not to scale). Close wipes everything and closes in one tap, so the page is always clean again. Nothing is saved. It is built into `shared/core.js`, so new lessons get it for free.

## Map
- Built lesson, not reached yet: grey stop with a lock badge.
- Lesson not built yet: grey stop with a faded number in a dashed outline. No lock.
- A chapter's last stop (the โจทย์ปัญหา test) has a **yellow** number pill with dark text; the other stops use the chapter colour. Grey and dashed states still win over yellow.
- Every built lesson shows its best result as 3 small stars above its number: filled ones are earned, empty ones are still to win. Lessons not built yet have no stars.
- The newest lesson to play has its stars and number bobbing up and down together, and the skater waits beside it. There is no "เริ่มตรงนี้" label.
- Cards close when the page scrolls or its width changes.

## Motion
Gentle and short: bob, roll, twinkle, pop. Celebrate wins (stars, unlocks) with a sound and a burst. Nothing flashes or moves fast.

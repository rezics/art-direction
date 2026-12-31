# From brief to proof

The [local helper](../scripts/direct.mjs) uses Node.js 18.3 or later. It reads local files, writes to standard output and runs no pack code. The examples below use a shell at the source root. For a detached install, set `D` to the installed director folder and run from a writable project directory.

## Try the supplied decision

```sh
D=skills/rezics-art-director
mkdir -p .temp/director
T=$(mktemp -d .temp/director/trial.XXXXXX)
node "$D/scripts/direct.mjs" plan "$D/assets/brief.json" > "$T/plan.json"
node "$D/scripts/direct.mjs" review "$T/plan.json" "$D/assets/decision.json" > "$T/art-bible.md"
node "$D/scripts/direct.mjs" check "$D/assets/decision.json" "$D/assets/shot.json"
```

Open [the trial sheet](../assets/mitten.png) beside the resulting Markdown. The example fixes `paper`, `cel` and `riso` so future installs reproduce the same comparison. Remove `compare` in a working copy to see automatic suggestions.

By default the director looks beside its own folder. To use separate locations append, for example, `--skills "/project/skills" --skills "/other/rezics-cut-paper"` to **both** `plan` and `review`, before shell redirection. Explicit locations replace the default search. The first matching pack wins. Each needs a matching `name` in `SKILL.md` and a nonempty `assets/<id>.js`. Discovery checks the files. Rendering verifies the brush.

## Write the brief

Start from [brief.json](../assets/brief.json). Use one sentence for `subject`. Include crops and duration in `format`, and the action, its contact and the deciding visual test in `focus`.

| Field | How to set it |
| --- | --- |
| `content` | Choose the primary load from `character`, `landscape`, `object`, `diagram`, `type` or `interface`. A wordless train crossing a bay may depend more on the landscape than the vehicle. |
| `mood` | Supply words such as `["tender","playful"]`. Matching is literal and case-insensitive. Preserve the user's nuances when interpreting the suggestions. |
| `copy` | Use the exact text, or `""`. More than 72 Unicode code points or more than two lines counts as long. Set `density` to `short` or `long` to override after measuring the real setting. |
| `motion` | Choose `still`, `loop`, `action` or `reveal`. Identify the hard beat in `focus`. |
| `budget` | `low`, `medium` or `high` estimates authoring effort. Separately time expensive frames and check memory on the delivery device when those constraints matter. |
| `compare` | Optional ordered array of two or three distinct [profile IDs](../scripts/profiles.mjs). Pin an explicit request or a purposeful contrast. |

The helper first looks for matches on content, copy, motion and effort. Mood breaks ties among those matches. With fewer than two matches it suggests two trials with cautions. These are starting hypotheses. A short slogan can survive a two-ink print where three translated paragraphs will need a protected text column. Keep the full copy and test that solution.

## Draw the same action

Read each plan entry's `dir/SKILL.md`. Use the stated `trial` to choose the decisive change. Give each candidate the same subject, camera bounds, text and key poses. Save distinct local artifacts or labelled panels on one sheet. Compare a quiet moment as well as the most dramatic one. A contact sheet of unrelated demos cannot decide a new brief.

For the four starting brushes the source repository offers two shared studies. In a checkout with its rendering tools set up, run these from the root.

```sh
node tools/render.mjs --scene kitten --style all --stills --output "$T"
node tools/render.mjs --scene coast --style all --stills --output "$T"
```

Inspect `kitten-all.webp` for the gaze and paw, and `coast-all.webp` for the train against the horizon. Those stills show one instant. For a timing question in the kitten scene, render motion by omitting `--stills`, inspect frames 35–37 and 95–97 at 24 fps, and check the return from 143 to 0. The [example sheet and source](proof.md) add a direct test of a single borrowed contour.

For another subject or a detached pack, work in the target project's drawing environment. Take one local brush at a time, build the same geometry with its own primitives and capture the same key frames. With type, preserve the words and reading order while varying grouping and weight. With a mechanism, keep the actual joint and contact times even when a diagram needs an alternate view.

## Review and carry forward

Copy [decision.json](../assets/decision.json) into the trial directory. Replace the example content with observed evidence. Keep `subject` identical to the brief. For each direction supply a local `file` relative to the decision file, a distinct `view` such as a panel or frame range, and what you `observed`. Record the selected `lead` and `because`. Use `support: {}` for an unassisted lead. Each secondary needs a role and an explicit stopping point.

Use the `art` rules for concrete choices. Include safe margins and reading order in composition, edge and silhouette in shape, and cadence or a held frame in motion. Give named colours as six-digit hex anchors. Set inclusive numeric `ranges` for measurable invariants with units in the key, such as `captionHeightPx: [24,28]` or `contactFrame: [36,36]`. Put the remaining visual test and repair in `review`.

```sh
node "$D/scripts/direct.mjs" review "$T/plan.json" "$T/decision.json" > "$T/art-bible.md"
node "$D/scripts/direct.mjs" check "$T/decision.json" "$T/shot.json"
```

Keep the bible with its proof files. For the next shot, record the observed values in a copy of [shot.json](../assets/shot.json). Report the lead, secondary roles actually used, named palette anchors present and all required measurements. Use the same coordinate system and frame rate. `check` returns a nonzero status on drift. To exercise it, change the kitten's stripe count to four or move the borrowed contour to the full body. Restore the approved value after comparing the proof.

## Trouble at review

- **Too few packs.** Check the paths and IDs. With one pack, make two controlled variants within it and label them as variants. With none, return a brief and proposed trials only. Do not substitute for a missing requested direction silently.
- **Missing or duplicate proof.** Resolve paths from the decision file. Label each panel precisely. The helper verifies nonempty files and distinct references. Inspect the pixels yourself for wrong frames, stale renders and mismatched subjects.
- **An apparent tie.** Test the weakest real case, such as a long translation, moving overlap or small crop. If both still work, take the simpler treatment to produce consistently.
- **A clean report but an awkward cut.** The numeric checks cover supplied measurements. View adjacent frames with the same crop and exposure. Look for a jumping anchor, flipped light, changing grain scale or a second style escaping its assigned layer. Recheck after repair.

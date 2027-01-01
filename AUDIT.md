# Audit: avioweave/pets (cross-audit with avioweave/road-work)

Date: 2027-01-01. Scope: verify the live demo works with no console errors in a real browser, and
check animation quality / breed distinguishability.

## Live demo: no console errors

Loaded `https://avioweave.github.io/pets/` in a real headless Chromium (console-error hook
installed before navigation). Clicked through multiple breeds (Pembroke Welsh Corgi, German
Shepherd, others) and both animation modes (idle/walk). Zero console/page errors at any point.

## Animation quality / breed distinguishability: backed by real geometric tests, not just eyeballing

The existing unit suite (26 tests, all passing) already asserts concrete, checkable distinguishing
features rather than relying on a human glancing at a render: erect vs. floppy vs. pointed ear
style per dog breed, the K-9 vest mesh present only on the German Shepherd, a tri-color saddle
pattern on the Beagle distinct from a solid Labrador coat, Siamese point-coloring vs. British
Shorthair's plain solid coat vs. Maine Coon's ear tufts + tabby pattern, the shared diagonal-trot
gait for every dog/cat/guinea-pig vs. the rabbit's distinct bounding gait, and idle-vs-walk
producing genuinely different rendered frames per pet (confirmed live via `npm run test:browser`'s
per-mode MD5 comparison). This is real, not cosmetic-only: distinguishing features are structural
(different meshes/proportions present or absent), not just different colors on one shared model.

## Genuine gap found and fixed: flaky browser smoke test (test-infra bug, not a product bug)

Running `npm run test:browser` repeatedly (5 consecutive runs) surfaced an intermittent failure:
whichever pet/mode combination happened to be screenshotted first after a `setPet()` call would
occasionally (~1 in 3-5 runs) read back as a near-blank frame (1 distinct color bucket) even though
the renderer reported real triangle counts. Isolating the exact same pet+mode combination outside
the full-suite loop always rendered correctly — this proved it was a browser-compositor-paint race
under host load (the headless page's WebGL backbuffer hadn't been composited yet when Playwright's
screenshot/`readPixels` ran), not a real rendering defect in any pet builder.

**Fix** (`test/browser-demo.mjs`): before every screenshot/pixel-variety check, force one more
explicit synchronous render (`window.demo.step(0)`, added as a no-op-time re-render) and wait for
two real `requestAnimationFrame` callbacks (not a fixed `setTimeout`, which is exactly the kind of
sleep that's flaky under variable host load) before capturing. Added a bounded retry (up to 6
attempts with increasing settle time) around the blank-frame check as a second line of defense.
Verified: 5 consecutive full runs all now pass 34/34 checks with 0 console errors (previously
failing roughly 1 in 3 runs on an unpredictable pet/mode).

## Test-infra gap found and fixed (unrelated repo, same root cause)

`npm run test:browser` failed out of the box on a fresh clone here too: `playwright` is referenced
by `test/browser-demo.mjs` and documented in the README, but was never declared in `package.json`'s
`devDependencies`. Added `"playwright": "^1.49"` as a devDependency so `npm install && npm run
test:browser` actually works from a fresh clone (same fix applied in `avioweave/road-work`, see its
own AUDIT.md).

## Needs Lewis's decision

- No product-level gaps were found in the pet builders themselves during this pass — the catalog,
  scope (dogs/cats/rabbit/guinea pig, shelter + K-9 context), and animation quality all held up
  under both the existing unit suite and fresh browser verification. Nothing to flag here beyond
  the test-infra fixes above.

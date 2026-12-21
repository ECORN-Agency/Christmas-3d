# Progress log

## 2026-12-21 — performance (branch `features/perf-lights`, nothing committed)

**Symptom:** office runs at ~2–3 fps in the user's Chrome (MacBook Air M3 15", viewport 1920x873, pixel ratio 1.75).

**Measured (live render loop, user's Chrome):**
- Each frame blocks ~360–370 ms in `R.render` (GPU-bound). `gl.finish()` timing is NOT reliable on ANGLE/Metal — measure the steady-state loop instead.
- No shader recompiles, texture uploads are tiny, draw calls ~1300 (not the bottleneck).
- Cause: number of shadow-casting lights. Sun + 3 shadowed spots → ~5 ms (vsync-limited); sun + 4 or more → ~350 ms. A cliff, not linear: likely a driver/ANGLE slow path once the shader samples 5+ shadow maps.
- Today 14 lights cast shadows: sun + 4 island pendants + 9 room lamps (`RICH` flag turns shadows on for every lamp on "capable" computers).
- Pixel ratio 1.75 → 1 only halves the cost (193 ms); lights without shadows are cheap.

**Correction (later the same day):** time inside `R.render` is not reliable either — the GPU wait moves into frame presentation. Measure the rAF frame interval only.
- Frame interval, user's Chrome, 1920x873, pr 1.75: 267 ms. pr 1 → 133 ms, pr .5 → 67 ms (fill-bound, linear).
- All shadows off → 167 ms. **All point + spot lights hidden → 17 ms (60 fps).**
- 24 spots alone → 50 ms; 26 points alone → 33 ms; 12 spots → 17 ms. Together (50 lights) → 267 ms: superlinear, the lit shader gets too big for the GPU.
- Many lights are tiny glows (distance ≤ 2.6) or have intensity 0 (switched-off lamps still cost the same).
- Done in working tree: shadow casters capped at 4 (sun, director lamp, two front pendants; `RICH` removed, kitchen lamp shadow off). Helps, but not enough alone.

**Next step (needs user OK):** cut lights to a budget of ~16: drop tiny glow point lights (keep the emissive meshes), merge paired spots on one fixture into one, replace wall art spots with emissive/fake pools; optionally cap pr at 1.25. Then rAF-interval measurement + screenshot comparison (before shots: scratchpad `shots-r128`).

**Decision so far:** full rebuild (Blender, baked lighting) is not needed for fps; a full three.js upgrade is not needed for this fix either.

**Next step:** cap shadow-casting lights at 4 (sun + 3 chosen lamps; `RICH` path in the `lamp()` and pendant code), compare screenshots before/after, re-run `tools/bench.js` and a long simulation (`tools/e.js`).

**Tools:** `tools/bench.js` (new) — real Chrome with GPU, seeded random, closes the Wrapped overlay, prints fps/frame/render ms and screenshots. Run with `NODE_PATH=<dir with playwright-core>/node_modules node tools/bench.js --shots <dir>`.

**Light cut, round 1 (working tree, not committed):** glow points detached, paired spots merged, wall art spots detached, pr cap 1.25 (AQL `[1.25,1,.85]`). Now 34 lights (17 spots, 15 points): 66 ms/frame in user's Chrome (was 267). pr 1 → 50 ms. Without the 15 remaining points → 17 ms (60 fps); with 4 points → 33 ms (30 fps). Frames quantize to vsync (16.7/33/50).
Remaining points: hallway/kitchen, garland, sofa lamps ×2, management floor lamp, 6 floor/table lamps (`room?c:0xffc27a` loop), warm fill 0xffd166, two blue accents 0x3f6bff. Waiting for user choice: 60 fps without them vs 30 fps keeping ~4.

**Fake light pools (working tree, not committed):** all 15 attached point lights replaced by `fakeLight()` (index.html, after `const S=new T.Scene()`): additive radial-gradient floor plane, radius = distance*0.55, opacity = intensity*0.45*k (k=.5 for the three big fills), exposes `.intensity`/`.color`/`isFakeLight` so switchable, roomLights, `setPower` and `applyDay` keep working (`isLight||isFakeLight`). Real lights: 19 (17 spots, hemi, sun), constant at runtime; 4 shadow casters.
Result in user's Chrome (1920x873): **60 fps, 16.7 ms/frame** (was 267 ms). 10-min sim: no errors. `tools/bench.js` got `--sim <sec>`.
Committed; light-budget rule added to CLAUDE.md. Open: check on the Air's built-in retina screen (pr 1.25).

## 2026-12-21 — hosting moved
Repo moved to `ECORN-Agency/Christmas-3d` (forked from `mfedorov-commits`, then detached; the original remote is removed). Hosting: GitHub Pages from `main` `/` → `https://ecorn-agency.github.io/Christmas-3d/` (instead of Cloudflare Pages on the original repo). Perf work merged to `main` via PR.

## 2026-12-21 — open: shadow artifacts (in progress)
User screenshot: striped/banded shadow under the ping-pong table (live site). Next: find which of the 4 shadow lights (sun, director lamp, front pendants x=±5 z=-1.5) causes it (toggle castShadow + zoom via `look()`), then fix bias/normalBias or mapSize for that light. Working on `main` locally; make a `bugs/` branch before editing.
- 2026-12-21: lamp hover wink disabled (branch bugs/lamp-hover-flicker) — it dipped pendant lights while dragging, so desk shadows flickered.
- 2026-12-21 (open): user still sees flicker under ALL tables while dragging (e.g. meeting-room table), even after the wink fix (live, PR #2). Ruled out by instrumentation during a real drag: no light intensity, pixel ratio, shadow-map or merge-batch changes; bounding spheres OK; only draw-call count changes (culling). Next suspects: sun shadow (2048 map, low grazing angle) still sampled at night if intensity > 0 → acne that swims with sub-pixel camera moves; spot beam cones (additive DoubleSide) through tables. Live checks run in user's Chrome on https://ecorn-agency.github.io/Christmas-3d/.
- 2026-12-21: drag flicker fixed (branch bugs/drag-shimmer): camera snapped to whole device pixels in cam(); DPR cap back to 1.5 (AQL [1.5,1.25,1,.85]). User confirmed locally: flicker gone. 60 fps on external monitor.
- 2026-12-21 (open): at high zoom, stair-stepped LIGHTER patches shaped like the table footprint appear on rugs under tables (kitchen round tables, ping-pong table); intermittent ("то есть то нет"). Facts: persists with all castShadow=false; vanishes when the kitchen rug (box 36 verts, color 0x432417, y -0.005..0.045, x -19.95..-10.55, z -2.95..15) is hidden; floor merged mesh top ~ -0.003. Fake pools at FAKE_FLOOR 0.06. Not reproducible in my headless/zoom captures. Handed to deep-analyst for code analysis.
- 2026-12-21: rug artifact cause found (deep-analyst): contact() shadow planes at y .045 = rug tops .045 → z-fight. Fixed on bugs/contact-zfight: planes at .052. Verified on frozen frame (before/after). Note: on the laptop's built-in retina screen (dpr 2) frames were 33 ms at any pixel ratio vs 17 ms on the external monitor — separate open item.
- 2026-12-21: user confirmed rug steps gone (bugs/contact-zfight, uncommitted). Next: fake wash light on the 4 wall portraits (their wall spots were detached in the light cut), same branch; then ask to deploy both.
- 2026-12-21: wall portraits got a fake additive wash (gradient plane at z -6.855, intensity proxy, switchable, isFakeLight) instead of the detached spots; lights stay 19, no errors. Uncommitted on bugs/contact-zfight together with the contact fix.
- 2026-12-21: portrait wash enlarged to match the real spot (plane 2.4x2.6, elliptical gradient, opacity = intensity*.34). Uncommitted on bugs/contact-zfight.
- 2026-12-21: portrait wash top no longer cut: gradient centre moved to the lamp (y 30/128), upward fade mask, plane 2.4x2.9 at -0.77, falloff pow 1.15.
- 2026-12-21: portrait wash kept below the lamp (gradient centre y 12/128, fade 12px, plane centre -1.18, horizontal scale .56).
- 2026-12-21: portrait wash is now a cone texture (narrow at lamp, wider/dimmer down; per-pixel ImageData), plane centre -1.4, opacity intensity*.45.
- Portrait wash v2: the old additive plane sat coplanar with the mat (z -6.855, frame artifacts) and over the photo (white haze). Now: the old real spot baked analytically (same position/angle/penumbra/decay) into wall + floor maps (the floor plane is 3.2 wide, wider than the pool, so it fades out by itself; a 2.4-wide one clipped it into a band; only side edges are faded, a fade at the wall/floor seam showed as a dark line), additive with a soft `1-exp(-WG*I)` roll-off (`WG=2.2`), wall plane at z -6.912 behind the frame; the photo glows via its own `emissiveMap` (`.45*k`) so it keeps its colours. A multiplicative variant (`dst*(1+src)`) was tried and rejected: purple blob. Still 19 real lights, `errors:[]`.

## 2026-12-21 · external images, retina and phone checks
- Moved 6 inline base64 JPEGs out of `index.html` into `img/*.webp` (Chrome encoder, q .8): `index.html` 624 KB → 302 KB, photos 242 KB JPEG → 153 KB WebP, loaded in parallel and cached separately. All 6 load (200), render checked.
- Retina (MacBook Air 15", dpr 2, user's Chrome, live site `?perf`): ~48 fps, median frame 16.7 ms, ~25% of frames 33 ms. `q=1` (pr 1.25, smaller canvas) gives ~50 fps: not fill-bound, so the dropped frames are CPU/compositor side. Not investigated further (user: retina looks fine).
- Phone-like bench (`--w 390 --h 844 --dpr 3`, M3 GPU): 60 fps; with `--throttle 4` (budget-phone CPU) 43 fps, render CPU 17.7 ms → CPU-bound on ~1330 draw calls; instancing repeated props is the lever if real phones stutter. Real-phone check pending (open the site with `?perf`, overlay bottom-left).
- iPhone 14 Pro Max (Chrome iOS = WebKit), live site `?perf`: fps 7, `q0 cap30 pr 1.50`, calls 1325, tris 643k; drops to 6-7 when zoomed in. AQ tried q1, saw no gain, reverted to q0 and capped fps instead. The first "no counter" report was a URL without `?perf`. On phones the counter now sits at the top (bottom holds the view controls). Next: `?perf&q=3` on the phone to tell fill-bound from draw-call/CPU-bound.
- iPhone `?perf&q=3` (pr .85, ~3x fewer pixels): still ~8 fps, started ~30 then dropped → not pixel-fill bound, something degrades over time. Added diagnostics: overlay shows per-frame `js` (mgWatch+cam+step) and `draw` (CPU time of `R.render`) in ms plus page time; `?noshadow` (no shadow maps) and `?nospot` (removes real spot lights before the loop) to bisect on the device.
- iPhone bisect: `?perf` 8 fps (js 6.5, draw 15.5 ms), `?noshadow` 8 fps, `?nospot` 50 fps (js 1.0, draw 4.7). Cause is the 17 real spots, not fill or shadows. Research: lightmap baking is what lit-looking mobile scenes use; deep-analyst: r128 unrolls all 17 GGX spot evaluations per fragment with no early out, light uniforms upload only on program switch; recommends per-zone spot subsets (each static batch evaluates only spots that reach it via onBeforeCompile + customProgramCacheKey). Fake floor pools as a phone fallback looked flat (tables unlit) and were dropped. Next device test: `?spot3` (shader evaluates only 3 spots, all uniforms kept: ALU vs per-draw uniform cost), `?mp` (mediump), `?noaa`.
- iPhone switches: `?spot3` 30 fps (capped by AQ cap30; js 2.3, draw 6.1) vs 7 fps default; `?mp` 7, `?noaa` 7. So the cost is per-fragment evaluation of all 17 spots (r128 unrolls GGX + spot shadow lookup for each, no early out). Fix: `lights_fragment_begin` patched at startup so each unrolled spot body runs only if `directLight.visible` and its colour is non-zero (out of cone/range or switched off add nothing anyway): same image, desktop 60 fps unchanged, screenshots match old path (`?noearly`) except presence-driven lamps. `tools/bench.js --qs '&noearly'` appends URL switches. iPhone check pending. Possible follow-up: AQ cap is sticky (a slow first second can cap a fast phone at 30/45 for the whole visit).
- iPhone after spot early-skip: ~20 fps at pr 1.5 with the kitchen lamps on (was 8); `?q=2` (pr 1.0) 31 fps; `?noshadow` + pr .85 49 fps. Now fill + shadow bound. The night sun (intensity 0) still sampled its PCF-soft shadow on every fragment: early-skip extended to directional lights (same image, screenshots match `?noearly`). AQ cap no longer sticky: lifted every 15 s and re-measured. iPhone check pending.
- iPhone after sun skip + AQ retry: pr 1.5 ~23 fps; AQ then dropped to .85 (31 fps, blurry). Fixed `?q=1` (pr 1.25) 28-55 fps depending on view/people, `?q=2` (pr 1.0) 32. Phones (`pointer:coarse`) now start at pr 1.25 and AQ never goes below 1.0 (`AQ.top=2`), capping fps instead. Desktop unchanged (pr 1.5, errors []).

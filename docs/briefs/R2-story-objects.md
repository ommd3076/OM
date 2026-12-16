# R2 brief: story objects (About story, /about/)

For AGY (coding agent). Source of truth: `docs/new-build/DIRECTION-V2.md`, section "Objects (3D)" and the pixel rule ("Pixels, not dots"). This brief covers round R2 only. Do not start R3 (media loops) or R4 (polish).

Scope of files: `portfolio-site/src/about-story/webgl/` (Resources.ts, RevealMaterial.ts, scenes/*.ts) and new helper files you create under `portfolio-site/src/about-story/webgl/objects/` if needed. Do not touch `components/`, `motion/`, `index.css`, `styles/`. Do not edit `portfolio-site/data/`.

Hard rules for AGY: no git, no package installs, never open `.env` files, never open `portfolio-site/data/*.json`, never touch `.codex/`, do not save screenshots to the repo. Run `npm run typecheck` in `portfolio-site/` only (no `npm run build`, no dev server left running). Write the report to `C:\ommd3076\Proejcts\OM\docs\briefs\R2-report.md`.

Black and white pixel rule: no dots, no circles. Squares only for any pixel-like detail. Keep palette to the DIRECTION-V2 colours below.

---

## 0. Shared facts (read first)

- `Resources.ts` `WEBGL_SOURCES` loads: `IntroScene` (IntroScene2.glb), `womanScene` (SceneWoman.glb), `LampScene` (SceneLamp.glb), `Pill1` (Pills.glb), `Pill2` (Pills2.glb), `Pill3` (Pills3.glb), `CanCoffee` (CanCoffee2.glb), `AssetsPhoneScene` (AssetsPhoneScene.glb), `Book` (BookRiggedwithTexture.glb), `Rope` (Rope.glb). Access through `this.app.resources.items.<Name>.scene`.
- `RevealMaterial.ts`:
  - `RevealShaderManager.patch(material)` uses `material.onBeforeCompile` and only works on materials that go through the standard shader chain (`#include <project_vertex>` must exist). Use `MeshStandardMaterial` for new meshes so the patch works. Do not use `ShaderMaterial` or `MeshBasicMaterial` for the reveal-visible mesh.
  - `RevealModelWrapper(parentGroup, model, opts)` traverses the model at construction time, patches every Mesh material it finds, then computes `revealCenter` and `revealRadius` from `Box3().setFromObject(this.group)`. **Anything added to the model after construction is NOT patched.** New objects must be in the model (or in the group) before `new RevealModelWrapper(...)` runs.
- Silhouette clone pattern (used in HeroIntroScene, WomanScene, LampScene): `model.clone()`, then `traverse` replaces every Mesh material with `MeshBasicMaterial` (`#00025b` in Hero and Woman, `#f8e8b8` in Lamp). Then a second `RevealModelWrapper` wraps the clone. The clone is created by cloning the model, so **anything added to the model before the `.clone()` call is automatically silhouetted too.** That is the rule for the man and the telescope: add them to the source model before `.clone()`.
- Timelines, scroll triggers, camera and `ScrollTrigger` settings are not to be changed in any scene.

---

## 1. The man replaces the woman (IntroScene2 hero and SceneWoman interlude)

### 1a. Where the woman is used today

- **HeroIntroScene.ts** (`constructor`, ~lines 111-150): `const introModel = this.app.resources.items.IntroScene.scene;` then `introModel.clone()` (silhouette, ~line 120) then `new RevealModelWrapper(this.group, introModel, ...)` (~line 135). The woman's meshes are inside `introModel` (nodes BG, main.001, main.004, FLOOR_NEW, Dress, Hair, Legs, AxisWoman). Dress/Hair/Legs are the woman. Nothing in the code names them; they are just children of the GLB scene.
- **WomanScene.ts** (`constructor`, ~lines 24-52): `womanModel = this.app.resources.items.womanScene.scene`, clone at line 30, `RevealModelWrapper` for both at ~lines 36-47. Nodes: Dress, Legs, Hair, Plane, Cylinder.

### 1b. What to do

1. Locate the woman meshes by name at runtime. In both scenes, `model.traverse` and collect the objects whose `name` is `Dress`, `Hair` or `Legs` (exact match, plus any child of them). Set `visible = false` on each. Do not delete them, so the GLB stays intact and easy to revert.
2. Build the man with a helper `buildMan()` in `portfolio-site/src/about-story/webgl/objects/Man.ts`, returning a `THREE.Group` named `'Man'`. Build it once and clone it per scene with `.clone()` (material and geometry shared; the clone of Group is cheap, but do not share the jacket canvas texture between clones as a mutable object, reuse is fine since the texture is read-only).
3. Compute the woman's height and centre at runtime before hiding her. In each scene:
   - `const wBox = new THREE.Box3(); [Dress, Hair, Legs].forEach(o => wBox.expandByObject(o));` (do this before setting `visible = false`, or use `expandByObject` which ignores visibility only for the object itself; safest: compute before hiding).
   - `const wH = wBox.max.y - wBox.min.y;` and `const wCx = (wBox.min.x + wBox.max.x)/2; const wCz = (wBox.min.z + wBox.max.z)/2; const wMinY = wBox.min.y;`
   - Scale the man group so its height equals `wH`: `man.scale.setScalar(wH / manHeight)`, where `manHeight` is the man's own Box3 height measured at build time (`manHeight` = 1.0 by construction, see recipe; still measure it).
   - Position: `man.position.set(wCx - manCx, wMinY - manMinY, wCz - manCz)` so the feet sit at the woman's base and the centre matches (measure `manCx/manCz/manMinY` from the man's own Box3 before scaling).
   - Add the man to the model: `introModel.add(man)` in HeroIntroScene (the GLB scene is the parent of the woman meshes, so use the same parent as `Dress`: `dress.parent.add(man)`). In WomanScene, do the same with `womanModel`. Add **before** `introModel.clone()` / `womanModel.clone()`.
4. Hero specifics: the spec says "mount at AxisWoman". Locate `AxisWoman` by name at runtime. If found, use its world position for the man's base (`AxisWoman.getWorldPosition`) converted to the model's local space, otherwise fall back to the woman's Box3 base as in step 3. Log nothing to console; if not found, use the fallback silently.
5. Reveal and silhouette: because the man is in the model before the clone and the `RevealModelWrapper`, it gets the same `MeshBasicMaterial` silhouette in the clone and the same `patch()` in the textured model. Do not add separate reveal code. The man's `MeshStandardMaterial` must have `roughness` 0.8 and `metalness` 0 (match the woman's material if it is standard; read `Dress` material at runtime and log its class name in the report, not in code).

### 1c. Man geometry recipe (units: model, man height = 1.0 before scaling)

Build with three.js primitives, smooth normals on the lathe (LatheGeometry with 24 segments).

- **Torso and long jacket** (`LatheGeometry`, 24 segments). Profile points (radius, y) from hem to shoulder, total height 1.0 (y=0 at the feet):
  - hem: r 0.22 at y 0.44 (mid-thigh)
  - waist: r 0.19 at y 0.66
  - chest: r 0.21 at y 0.78
  - shoulders: r 0.24 at y 0.86
  - collar: r 0.12 at y 0.90
  - Close the lathe at the top with a point at r 0 (y 0.90).
  - Scale the lathe in x by 1.0 and z by 0.62 (flatter front/back, like a real torso).
- **Neck**: CylinderGeometry r 0.05, height 0.06, at y 0.915.
- **Head**: SphereGeometry r 0.065 at y 0.93 (48 w, 32 h segments).
- **Hair**: SphereGeometry r 0.07, scale y 0.75 (oblate cap), position at y 0.95 and z -0.015 (shifted back) so the face is at the front. Hair colour `#111111`.
- **Arms**: two CapsuleGeometry(r 0.035, length 0.36), each hanging from the shoulder at x ±0.25, y 0.84. Rotate each around z by ±6 degrees so the arms hang slightly away from the body. Sleeves in jacket colour.
- **Hands**: SphereGeometry r 0.035 at the arm end, colour `#8d5a3b`.
- **Legs**: two CapsuleGeometry(r 0.045, length 0.45) from y 0 up to y 0.45 (so the top of each leg is at mid-thigh, under the jacket hem), x ±0.09. Colour `#0b0b1a`.
- **Shoes**: two BoxGeometry 0.10 x 0.05 x 0.16 at the leg bottoms, offset z +0.02 (toe forward). Colour `#0b0b1a`.
- Merge is optional. The spec says "one mesh group": a `THREE.Group` named `'Man'` containing these meshes is enough; do not use `BufferGeometryUtils.mergeGeometries` unless the mesh count causes a measured frame drop.

Materials:
- Jacket: `MeshStandardMaterial({ color: '#010d6e', roughness: 0.8, metalness: 0, map: jacketWeaveTexture })`
- Skin: `MeshStandardMaterial({ color: '#8d5a3b', roughness: 0.7 })`
- Legs and shoes: `MeshStandardMaterial({ color: '#0b0b1a', roughness: 0.85 })`
- Hair: `MeshStandardMaterial({ color: '#111111', roughness: 0.6 })`

Jacket weave texture (no dots, squares only): `CanvasTexture` on a 64x64 canvas. Fill `#010d6e`, then draw 4 px cream squares (`#fef1d0`) on a 8 px grid at `globalAlpha = 0.12`. Set `texture.wrapS = texture.wrapT = THREE.RepeatWrapping`, `texture.repeat.set(4, 4)`, `colorSpace = SRGBColorSpace`, `anisotropy` 4. Apply to jacket only.

### 1d. What must not change

- Scroll timelines in both scenes (`tlScrollGroup`, `tlScroll`, `ScrollTrigger` params), the `scrollGroup()` distances (1.5), the `scaleState` tweens, the reveal tweens (`progress` -0.8 to 0.8 in Hero, -0.58 to 0.7 in Woman), noise amplitude and frequency, durations, `'<5%'` offsets, the `revealOnProgress` function.
- Camera and `groupWrap` mouse parallax in `update()`.
- Renderer and light settings.
- Silhouette colour `#00025b` in Hero and Woman.

Acceptance for 1: no part of the girl is visible at any scroll point, the man appears with the same reveal timing, and the silhouette clone shows the man's shape.

---

## 2. The telescope replaces the lamp (SceneLamp)

### 2a. Where the lamp is used today

- **LampScene.ts**: `lampModel = this.app.resources.items.LampScene.scene` (~line 113). Clone at line 118 with `MeshBasicMaterial('#f8e8b8')`. `RevealModelWrapper` for clone and model at ~lines 124-134. Nodes: TableBase(.001-.004), floor, Base, Lampshade, TopDecor, 'LAMP axes', Wall, BallDecor(.001...). `vaporTrail` (`LampVaporTrail`, a yellow ShaderMaterial, `#ffd400` fill) is added to `this.group`. The timeline `tlRevealScene` (~lines 148-170) animates `revealerClone.model.position`/`rotation`, and `group.scale` and `group.rotation` with `.to`.
- There are **no three.js Light objects** in LampScene.ts. The "light" in the scene is the vapor trail and any emissive/light nodes in SceneLamp.glb. AGY must traverse the GLB at runtime and log (report only, not code) any `Light` instances or nodes with `name` containing `Light` or `Lamp`. Do not change any light tween.

### 2b. What to do

1. Hide these nodes by name, with `visible = false`: `Base`, `Lampshade`, `TopDecor`, and every object whose name starts with `BallDecor`. Keep `TableBase*`, `floor`, `Wall`, `LAMP axes` (LAMP axes is an axis helper node; keep it hidden too if it draws geometry; check and report).
2. Build the telescope with `buildTelescope()` in `portfolio-site/src/about-story/webgl/objects/Telescope.ts`, returning a `THREE.Group` named `'Telescope'`. Add it to `lampModel` **before** the `.clone()` at line 118, so it gets the silhouette and the reveal patch.
3. Position: place the telescope at the old `Base` node's world position, converted to the `lampModel` local space (`lampModel.worldToLocal(base.getWorldPosition(new THREE.Vector3()))`). If `Base` is not found, fall back to the centre of `TableBase` bounding box top. Telescope tripod stands on the table top, not sunk into it. The tube aims up about 35 degrees toward the wall side (rotate about x by about -35 degrees and about y to face the Wall).
4. Light: the spec says the lamp's light becomes soft cool moonlight (`#cfe0ff`) from above. Add a `THREE.SpotLight` or `PointLight` only if the scene already has lights; if the scene has no light, add one `DirectionalLight` named `'Moonlight'` colour `#cfe0ff` at intensity 0.8, positioned above and to the window side (x -2, y 4, z 1 in scene space) and add it to `this.group`. Keep the trail and the timelines exactly as they are. The "intensities' tweens": if a tween targets a light intensity in code, keep the same tween and target the moonlight instead. Do not add new tweens.

### 2c. Telescope geometry recipe (model units; use the lamp's Lampshade height as reference: measure its Box3 height at runtime as `LH`, and fall back to LH = 0.5 if absent)

- Tripod: three tapered cylinders (`CylinderGeometry(0.012, 0.018, L, 8)`), `L = LH * 1.1`, splayed 22 degrees from vertical, placed at 120-degree spacing on a radius 0.12 circle. Wood colour `#5a3d25`, roughness 0.8.
- Mount box: `BoxGeometry(0.08, 0.06, 0.08)`, at the top of the tripod, colour `#222`.
- Tube: `CylinderGeometry(0.035, 0.035, LH * 1.6, 24)` along the tube axis, colour `#fef1d0`, roughness 0.45. Rotate so the tube points up at 35 degrees (see 2b step 3).
- Dew cap: `CylinderGeometry(0.042, 0.042, LH * 0.18, 24, 1, true)` in front of the tube objective end, colour `#010d6e`, `side: DoubleSide`.
- Focuser: `CylinderGeometry(0.012, 0.012, 0.05, 16)` on the tube side, colour `#c9a45c` (brass), metalness 0.6, roughness 0.35.
- Finder scope: `CylinderGeometry(0.012, 0.012, LH * 0.5, 12)` offset 0.05 to the side of the tube, parallel to it, colour `#fef1d0`.
- Eyepiece: `CylinderGeometry(0.014, 0.014, 0.06, 12)` at the rear end, colour `#010d6e`.

Materials: `MeshStandardMaterial`, never `MeshBasicMaterial` for the visible telescope (the silhouette clone replaces it anyway).

### 2d. What must not change

- `tlRevealScene`, `scrollGroup()`, `.to(this.group.scale...)`, `.to(this.group.rotation...)`, `vaporTrail` settings, `noiseAmp` 0.598, `noiseFreq` 2.5, the `'<15%'` and `'<10%'` offsets, the `revealerClone.model.position.z` from -2 (the telescope must not start from a different position than the lamp).
- Silhouette colour `#f8e8b8`.
- The `LampScene.glb` table and wall stay.

Acceptance for 2: telescope visible in the same place as the lamp was, same reveal timing, no lamp shade visible, cool moonlight tint on the telescope.

---

## 3. Keycaps replace the pills in the tunnel

### 3a. Where the pills are used today

- **TunnelScene.ts**: `pillModels` array at lines ~46-50 from `Pill1` (Pills.glb, Cylinder), `Pill2` (Pills2.glb, PillCapsule), `Pill3` (Pills3.glb, PillSplit / PillSplit.001). The rope (`Rope.glb`) is cloned `qty + 8` times (qty = 19) with `staggerFactor` 5.25. Read lines 80-120 for how `pillModels` are placed and animated (`tlPills`, `timeScale`, velocity coupling). **Verify this at runtime before writing code**; the pill placement code is below line 80 and was not read by the brief writer.
- The rope colours are set at lines 60-70 (`color1` `#fef0d0`, `color2` `#001d82`). Leave them.

### 3b. What to do

1. Create `buildKeycap(size, legend)` in `portfolio-site/src/about-story/webgl/objects/Keycap.ts`. Use `RoundedBoxGeometry` from `three/examples/jsm/geometries/RoundedBoxGeometry.js` (already part of three, no install). Import path exactly that.
2. Replace each of the three pill meshes with a keycap of the same role:
   - Pill1 (Cylinder) → 1u keycap, size `0.18 x 0.07 x 0.18`, radius `0.02`.
   - Pill2 (PillCapsule) → 1.5u keycap, size `0.27 x 0.07 x 0.18`.
   - Pill3 (PillSplit) → 2u keycap, size `0.36 x 0.07 x 0.18`.
   Use one `RoundedBoxGeometry` per size, shared by all instances.
3. Each keycap has a top-face legend via `CanvasTexture`. Legends: `O`, `M`, `⌘`, `⏎`, `Esc`, `∑`, `ε`, `λ`. Assign legend by instance index: `legends[i % 8]`, so the 19 instances show all eight. Canvas 256x256, serif (`'Instrument Serif', Georgia, serif`), 160 px. Top face: colour `#fef1d0` background, legend `#010d6e`. Other faces `#010d6e` (use a material array: index 2 is the top face in RoundedBoxGeometry; verify by drawing and checking in one screenshot in the live browser, then remove the test).
   - Alternate: every second keycap is `#010d6e` with cream legend `#fef1d0`, so the tunnel alternates cream and blue, matching the rope.
   - Materials: `MeshStandardMaterial({ roughness: 0.6 })`, with `map` on the top face via a material array `[side, side, top, bottom, side, side]` built per instance. Keep the legend texture count to 8 canvas textures total (create them once).
4. Keep the instance count at 19 per pill type (the original code clones per index), with the same `position`, `rotation`, offsets, stagger and exit scale. Replace only the geometry/material. If the original code uses `clone()` of the GLB mesh, replace the clone's `geometry` and `material` with the keycap ones; do not change the `position`/`rotation`/`scale` assignments.
5. Keycaps are not patched by RevealMaterial in this scene (the tunnel has no reveal). Do not add one.

### 3c. What must not change

- `staggerFactor` 5.25, `qty` 19, `qty + 8` rope count, `tlPills` timeline and its `timeScale(Math.max(0.2, 1 + velocityFactor))` coupling, `group.visible` toggles, fog `(color1, 30, 100)`, rope colours.
- Keycap `scale` from the original code's exit scale: keep whatever `scale` the pill had; if the keycap is much bigger or smaller, scale it by `originalBoxMaxDimension / keycapMaxDimension` computed at runtime so the tunnel keeps its silhouette size.

Acceptance for 3: tunnel shows keycaps with legends, same 19 instances, same motion and speed response to scroll velocity.

---

## 4. Can labels show project names

### 4a. Where the cans are

- **CansScene.ts**: `canModel = this.app.resources.items.CanCoffee.scene` (line ~24). `count` = 64 instances, `canModel.clone()` (the first is the original). Note: clones share materials with the original. The can nodes: `'LID BOTTOM'`, `'lid top'`, `'label_energy_front'`, `'label_energy_back'`, `'CAN BODY'`, `'TOP'`, `'BOTTOM'`, `'CAN BODY.001'`.

### 4b. What to do

1. Make eight `CanvasTexture`s, one per project, in `portfolio-site/src/about-story/webgl/objects/CanLabels.ts`. Names in this order (index 001 to 008):
   1. Constellation Lab
   2. Costellar
   3. RuleCanvas
   4. Super Harness
   5. Meridian Folio
   6. arQ
   7. Learning CRC Visually
   8. Cerenetics
2. Canvas size: match the original label UV area. Read the UV bounds of `label_energy_front` at runtime (min/max of the `uv` attribute) and set the canvas aspect ratio to `(uMax-uMin)*W / ((vMax-vMin)*H)`. Use 1024 px on the long side. Background `#0042af`. Text in cream `#fef1d0`. Layout: index `001` small top-left in a 0.06 height, project name large in the serif at roughly 0.12 of the height, centred, bottom small square mark (4 px squares, cream) as a pixel detail, no dots. Make the text fit the width: shrink the font until it fits, then stop.
3. Replace the map on `label_energy_front` and `label_energy_back` only. Clone the material per label: `const m = mesh.material.clone(); m.map = tex; m.needsUpdate = true;`. Do not change the material of the can body or lid.
4. Assign labels by can index: `const k = i % 8`. Use `canModel.clone()` as-is, then for each can (index i) find its label meshes and set `map` to the texture for `k` (clone the material once per distinct `k`, eight total, not one per can, to keep draw calls low).
5. Hover keeps the lift and spin code unchanged.

### 4c. What must not change

- `count` 64, `spacing = canWidth * 1.1`, `shiftDist`, `tlMoveCans` (`repeat -1`, `ease none`), `carouselGroup` offsets, `group.scale` 0.5, rotations `(0.3, -0.5, 0)`, mouse parallax, the scroll trigger, the hover lift and spin.

Acceptance for 4: each can's label shows its project name and index; the sliding carousel and hover still work.

---

## 5. Phone scene: hide only the four props

### 5a. Where

- **PhoneScene.ts** `assetsGroup.traverse` (lines ~137-185). Current code: `STOP_BLACK` (line 139), `Z_BEGE` (144), `Z_BLUE` (149), `STOP` (154), `BEND_PLANES` (159). The reveal loop (~lines 160-185) adds fromTo tweens for every child whose name includes `STOP`, `_`, or `BALLZ`.

### 5b. What to do

1. Inside the traverse, for objects named `Z_BEGE`, `Z_BLUE`, `STOP` and `STOP_BLACK` (match with `child.name === ...` to be exact; the existing code uses `includes` for the first three, keep the order so `STOP_BLACK` is not caught by `STOP`), set `child.visible = false`.
2. In the reveal loop, skip these four objects (`if (hidden.has(child)) return;` or `continue`-equivalent). **Do not** change `indexAsset` for the other children: keep the increment as in the original, so the other props keep their delays. (If the skipped objects currently increment `indexAsset`, keep incrementing them. Report which behaviour the original code has.)
3. Keep `BALLZ` and `BEND_PLANES` and all other children, with their reveal and motion.

### 5c. What must not change

- All other PhoneScene transforms, timelines (`tlRevealAssets`, `bendPlanes`), `assetsGroup.scale` 0.27, rotations.
- The `BEND_PLANES` motion and `BALLZ`.

Acceptance for 5: no Z letters and no STOP signs visible in the phone scene; BALLZ and BEND_PLANES still there and moving.

---

## 6. Book: "Field notes" page texture

### 6a. Where

- **BookScene.ts**: `bookGltf = this.app.resources.items.Book`; `this.book = bookGltf.scene`; animation clips loaded into `this.actions` with `LoopOnce`, `clampWhenFinished`. Page texture is in the GLB (`BookRiggedwithTexture.glb`). The mesh names and material names of the page were **not** inventoried by the brief writer. AGY must, first, traverse `this.book` and log (in the report, not in code) every mesh name, material name, and `material.map?.name`, and identify the two page faces (left and right) and the cover.

### 6b. What to do

1. Create `buildPageTexture()` in `portfolio-site/src/about-story/webgl/objects/BookPages.ts`. Two canvases, each 1024x1400 (portrait pages). Left: title **"Field notes"** in the serif, large (roughly 110 px), with a single thin cream rule below. Right: the line **"A few papers are under review. One is accepted at Elsevier and not yet published."** set in serif at about 44 px, wrapped at the page width, followed by the four layer titles from the existing project data (see below). Background of both pages: the paper colour from the existing page map (sample the existing page texture's average colour at runtime; if not possible, use `#f4efe4`). Ink colour `#010d6e`.
   - **Layer titles**: read them from the existing page texture by sampling the current GLB texture for its visible text? That is not possible. Instead take them from the existing project data in `portfolio-site/src/data/portfolio.ts` (read only; do not open `portfolio-site/data/*.json`). If the four layer titles are not in that file, leave the layer titles off the page and list them as "not located" in the report. Do not invent them.
   - Do not add any other copy. Copy is fixed by the owner's text above. The papers line is the owner's approved wording (no period after M in his name anywhere on the page).
2. Orientation check: the spec says the v1 right page was upside down. Verify orientation before final: temporarily draw a large arrow (pointing to the top of the page) on the right canvas and look at it on the mesh in the live browser (localhost:4341/about/, scroll to the book scene). If the arrow is upside down, flip the canvas with `texture.flipY = false` or rotate the canvas 180 degrees, then **remove the arrow** and confirm the text reads correctly.
3. Assign the canvases to the page materials by the names found in step 6a. Clone the page material and set `map` on the clone (`material.clone()` then set `map` and `needsUpdate = true`), so the cover material is not affected.
4. Keep the book animation clips, `mixer`, `actions`, `tlOpenBook` and the scroll trigger unchanged.

### 6c. What must not change

- Book animation clips and mixer; `tlOpenBook` timings; `scaleState` 0.6; the `Particles` (`z.png`) in the book scene (leave it).

Acceptance for 6: left page reads "Field notes", right page reads the papers line correctly in the correct orientation, book still opens and closes as before.

---

## 7. Acceptance list (all must pass before reporting)

1. No girl visible at any scroll point in IntroScene2 (hero) or SceneWoman (interlude). Check the Dress, Hair and Legs meshes are `visible === false` and the man is visible.
2. The man appears with the same reveal and silhouette timing as the woman (same tween values; the man is in the same model so it is revealed with it).
3. Telescope in place of the lamp; no lamp shade or base visible in SceneLamp.
4. Tunnel shows keycaps with legends, 19 instances per pill type, same motion.
5. Cans show the eight project labels with indices 001 to 008.
6. Phone scene: no Z letters and no STOP signs; BALLZ and BEND_PLANES present and animating.
7. Book pages read correctly ("Field notes" on the left, papers line on the right), in correct orientation; the temporary arrow is removed.
8. `npm run typecheck` passes in `portfolio-site/` (do not run `npm run build`).
9. No console errors at `http://localhost:4341/about/`. Check with the browser's console after a full scroll through every scene.
10. 60 fps: check the frame time in the browser performance panel during a scroll through the telescope and the tunnel. Report measured fps, not an estimate. If below 55 fps, report the scene and the object count.

## 8. Report

Write `C:\ommd3076\Proejcts\OM\docs\briefs\R2-report.md` with:
- Each of items 1 to 6: done or not done, the file and function changed, and the measured result.
- The mesh names and material names logged for the book (6a) and for the lamp light nodes (2a).
- The woman's and the lamp's measured Box3 heights (`wH`, `LH`).
- Any node that was not found (for example `AxisWoman`, `Base`, `Lampshade` names), with the fallback used.
- The layer titles located or "not located".
- Typecheck result, console errors (none or list), fps measured.
- Anything not checked.

Do not save screenshots. Do not commit. Do not edit files outside the scope in the header of this brief.

## Main-session correction (overrides anything above)
- Book pages DO show the four layer titles, exactly: "01 Problem and constraints", "02 Formal model", "03 The instrument", "04 Verifier and security". Left page: "Field notes" as title, then those four lines. Right page: "A few papers are under review. One is accepted at Elsevier and not yet published."
- Node names were read from the GLB files by the main session and are exact (AxisWoman exists in IntroScene2; Base, Lampshade, TopDecor, BallDecor.* exist in SceneLamp). Log any light nodes before changing the light.

## R1 leftovers to fix in this round (measured live at 1536x864)
1. Preloader: the 000-100 counter sits on top of the "Enter Site" button text (reads "Enter S100"). Put the counter on its own line 24px below the wordmark, and fade it out (opacity 0, 0.4s) before the Enter button fades in. Check the OM M DODDAMANI wordmark is actually visible in the preloader (it was not visible in the live capture).
2. Insight indicators (bottom-left, six round dots after the "Insights" label): make each a 4x4px square, same colours and states.
3. `.subtitle__dot` everywhere (the small round dot before labels): make it a 4x4px square (border-radius 0).
4. Any other border-radius:50% decorative dot in sleepwell.css that is a dot (not a ring, button or circle frame): square it.
5. Stats section circle (".stats" / "section-reboot", the ring around "74/74") is filled with a dotted pattern image (textures/pattern.webp or similar). Replace that texture with a CanvasTexture/CSS background of cream #fef1d0 square pixels (3-5px squares, random sizes, same density and same blue background), keep every animation (scale-in, pattern scale 2 to 1).
6. Search for any other image or texture that is a dot pattern (pattern.webp, group31.avif, texture4.webp, floor textures) and list in the report which are dotted; replace the dotted ones the same way.

# R2c Report — Three Faults Left After R2b

## Fixes Applied

1. **Hero Man Visibility & In-Place Deformation (`webgl/objects/DeformMan.ts`, `webgl/scenes/HeroIntroScene.ts`, `webgl/scenes/WomanScene.ts`)**
   - Replaced the primitive `Man.ts` approach (which hid `Dress`/`Hair`/`Legs` and added a separate group) with `deformWomanToMan(model)` in `DeformMan.ts`, and deleted `webgl/objects/Man.ts`.
   - Because `Dress`, `Hair`, and `Legs` remain in their exact original scene-graph positions, transforms, and `visible = true` state, they go through the exact same `RevealModelWrapper` patching, `uRevealCenter`/`uRevealRadius` computation, and `#00025b` silhouette cloning as the original woman, and stay visible when scrolling back to the top.

2. **Man Geometry Deformed from Woman's Meshes (`webgl/objects/DeformMan.ts`)**
   - **Dress → Coat**: Cloned geometry; scaled top 30% (`t > 0.65`) `x` by `1.28` and `z` by `1.1`, bottom 40% (`t < 0.45`) `x` by `0.86`, pulled vertices below `45%` of total body height up toward the `45%` hem line, scaled overall height by `+6%` around `worldFeetY`, recomputed smooth vertex normals, and applied `MeshStandardMaterial({ color: '#010d6e', roughness: 0.8, metalness: 0, map: jacketWeaveTexture })` (8% alpha 4px cream squares).
   - **Legs**: Cloned geometry, scaled `x` by `1.12`, extended upper leg vertices smoothly to meet the new coat hem (`+4%` overlap), scaled `+6%` around `worldFeetY`, recomputed smooth normals, and applied `MeshStandardMaterial({ color: '#0b0b1a', roughness: 0.85, metalness: 0 })`.
   - **Hair → Short hair**: Cloned geometry, pulled vertices below `earY` up to `earY`, clamped every vertex within `1.08 × headRadius` of `headCenter`, scaled `+6%` around `worldFeetY`, recomputed smooth normals, and applied `MeshStandardMaterial({ color: '#111111', roughness: 0.6, metalness: 0 })`.

3. **Lamp-Scene Wall & Floor Square Pixels (`webgl/scenes/LampScene.ts`, `utils/pixelPattern.ts`)**
   - Updated `LampScene.ts` to match any `THREE.Mesh` whose own name or parent's name includes `wall` or `floor`, replacing its `.map` with `createSceneSquarePixelTexture('#010d6e', '#1a5cff', 81, std.map.flipY, 2, 4)` (2–4px blue squares on `#010d6e` navy).
   - Checked `public/textures/`:
     - Dotted textures replaced in code: `pattern.webp` (`.pattern` CSS inline SVG), `tunnel_texture.webp`, `floor_texture.webp`, `floor_lamp_texture.webp`, `texture4.webp` (all replaced by `getSquarePixelPatternUrl()` / `createSceneSquarePixelTexture()`), `z.png` (replaced by 4px cream square canvas atlas).
     - Logo/video assets unused in JSX: `group31.avif`, `logo.svg`, `ender_cover.webp`.
     - Non-dotted / kept: `px.jpeg` (cubemap), `cover.png`, `favicon.png`.

## Verification

- `npm run typecheck` (`tsc --noEmit`): **passed** with 0 errors. (`npm run build` skipped per instruction.)
- Live browser check at `http://localhost:4341/about/` (1536×864): pending user live verification (Chrome remote debugging unavailable in this session).

## R2d

### Root Cause & Fix
- At 2–4 s after Enter, the `#00025b` silhouette clone (`MeshBasicMaterial` with `side: THREE.DoubleSide`) was visible on the dune crest, then at ~9 s `tlRevealScene` removed the silhouette clone (`this.revealerClone.group.remove(this.revealerClone.model)`), leaving the textured `introModel`.
- In `DeformMan.ts`, the new `MeshStandardMaterial`s created for `Dress`, `Legs`, and `Hair` omitted `side: THREE.DoubleSide` (whereas the original silhouette clone used `side: THREE.DoubleSide`), and `#010d6e` without emissive/rim light blended into the blue sky.
- **Changes applied**:
  - **`portfolio-site/src/about-story/webgl/objects/DeformMan.ts`**: Added `side: THREE.DoubleSide` to the coat, legs, and hair `MeshStandardMaterial`s, lifted the coat base colour and weave texture background to `#14208a` with subtle `emissive: '#0a1252'` (`emissiveIntensity: 0.25`).
  - **`portfolio-site/src/about-story/webgl/scenes/HeroIntroScene.ts`**: Added `DirectionalLight('#cfe0ff', 0.55)` (`HeroRimLight`) at `(-2, 3, -3)` to `this.group` so the coat silhouette has a crisp rim highlight against the blue sky.

### Verification
- `npm run typecheck` (`tsc --noEmit`): **passed** with 0 errors. (`npm run build` skipped per instruction.)
- Live browser check at `http://localhost:4341/about/`: pending user live verification.

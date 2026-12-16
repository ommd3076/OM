# R2b: fixes to R2, measured live at 1536x864 (main session)

Same hard rules as R2: keep every timeline, scrub, camera and reveal. Typecheck only. No git, no installs, no .env, no saved screenshots. Report to `docs/briefs/R2b-report.md`.

## 1. Hero man: not visible

**Seen:**
- After Enter, only a dark blue silhouette is visible, floating in the sky behind the title (around 50% x, 30 to 60% y), with no textured man.
- After scrolling away and back to the top, nothing is visible at all.

**Wanted:**
- The man stands exactly where the woman stood: on the crest of the front dune, with feet touching the dune surface, at the woman's original screen size. For scale, the woman stood centre screen, about 22% of the viewport tall, with her feet at about 66% from the top.
- The textured man fades in through the same reveal as the woman, and the silhouette clone hands over to him.
- He stays visible when scrolling back up.

**Hints:**
- Compute the position from the hidden Dress/Legs Box3 in world space, *after* the model's own transforms.
- Make sure the man's materials go through the same material replacement or RevealMaterial path the woman's meshes went through. That path may not accept MeshStandardMaterial: check how the scene assigns materials to `Dress`/`Hair`/`Legs` and do exactly that for the man's meshes.

## 2. Man looks crude (seen in the interlude scene, scroll about 9000)

**Seen:** a boxy mannequin with square shoulders, straight tube legs and a stiff, blocky look.

**Wanted:** refined and natural, in the same soft low-poly style as the original woman.
- Lathe profile (y from 0 = hem to 1 = collar, radius as a fraction of height): (0, 0.115) (0.15, 0.108) (0.45, 0.098) waist (0.75, 0.118) chest (0.92, 0.125) shoulder (0.97, 0.09) (1.0, 0.045) collar.
- Use 32 segments and smooth normals. Scale z to 0.7.
- The coat hem sits at 48% of total body height; the legs show below it.
- Legs taper from 0.05 to 0.035 of height, with a 3 cm gap between them.
- Arms hang close to the body (2 to 3 degrees, not 6), slightly bent forward 4 degrees. Hands are inside the coat sleeves (sleeve ends are slightly wider).
- Head: sphere r 0.062. Short hair: a cap covering the top and back of the head, without making the head bigger.
- Neck: short.
- Shading: smooth everywhere, never flatShading.
- The square-pixel weave stays very subtle (8% alpha).

## 3. Dots still in the interlude scene

**Seen:** the sky and the dune in the woman scene (scroll about 9000) are covered in a dotted texture with white blobs.

**Wanted:**
- Replace that texture (find it in `WomanScene` / the SceneWoman materials) with the same composition drawn with square pixels: squares 3 to 6 px in cream on blue, with the same density and distribution.
- The dune's black patches stay as smooth shapes.
- Same for the lamp scene's wall (seen at scroll about 22800: a navy wall full of blue dots).

## 4. Keycaps too big and grey

**Seen:** in the tunnel (scroll about 5000), two huge grey slabs fill a third of the screen.

**Wanted:**
- Each keycap's max dimension equals the original pill's max dimension (measure the pill Box3 and scale to it, not to anything else).
- Colours come in two variants:
  - cream body `#fef1d0` with a dark blue `#010d6e` legend;
  - dark blue body with a cream legend.
- Use MeshStandardMaterial roughness 0.5, or whatever material the pills used, so the tunnel lighting matches.
- The legend is crisp, centred on the top face, at about 55% of the face.

## 5. Can labels cropped

**Seen:** names are cut at the label edges ("Constellation" shows as "nstellation", "Meridian Folio" as "idian Folio").

**Wanted:**
- Draw the name centred in the part of the label UV that faces the camera when the can is at rest.
- Keep it inside the middle 40% of the label width, shrinking the font until it fits. Put the index 001 to 008 above it.
- Verify by reading every can name in the live carousel.

## 6. Lamp scene (scroll about 22800)

**Seen:**
- A big spiky orange-yellow light cone still covers the table (the lamp's glow mesh).
- The telescope floats above the table, thin, with its tripod hanging in the air.

**Wanted:**
- Hide the lamp glow mesh.
- In its place, add a soft cool shaft of moonlight: a cream `#fef1d0` cone at 8% opacity, additive blending, coming from the upper left and falling on the table. It uses the same tween the glow used (scale and opacity timings unchanged).
- The telescope stands ON the table top: tripod feet touch the table surface (measure the TableBase top Box3).
- Size the telescope to roughly the lamp's full height (Base plus Lampshade). The tube is visibly thick, with a diameter about 12% of its length.

## 7. Footer leftovers (bottom of the page)

**Seen:**
- Top-left: the original logo (moon in a circle) with "Sleep Well".
- Above the book: floating "Z z z" letters.
- The book pages look blank.

**Wanted:**
- Remove the logo icon. Replace the "Sleep Well" text with "Om M Doddamani" in the same type and position.
- Remove every Z sprite. In its place, use 6 tiny cream square pixels (4 px) that drift up from the book with the same motion the Zs had.
- Make the page texture visible and readable when the book opens: "Field notes", the four layer lines, and the papers line. Check that the orientation is correct.

## 8. Preloader

**Seen:** the wordmark breaks into two lines ("OM M" / "DODDAMANI").

**Wanted:** one line, `white-space: nowrap`, with letter-spacing as in the hero title, sized so it fits within 80vw.

## 9. Check before reporting

Scroll the whole page at 1536x864 and confirm in the report, item by item, what you saw. Also run a search for "Sleep", "Z", "zzz", "moon" and "logo" in the components and scenes, and make sure nothing of that kind is visible.

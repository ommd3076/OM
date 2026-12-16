# R2c: three faults left after R2b (measured live, 1536x864)

Same hard rules as before. Typecheck only. No git, no installs, no .env, no saved screenshots. Report to `docs/briefs/R2c-report.md`.

## 1. Hero man is still not visible (highest priority)

- Load http://localhost:4341/about/, click Enter and wait 8 s. The dunes and title show, but no figure stands on the dunes.
- Debug it properly before changing anything else:
  - In `HeroIntroScene`, log the world-space Box3 of the 'Man' group, his `visible` flag, every material's `opacity`/`visible`/`uniforms` after the intro timeline ends, and whether he is in the scene graph of the object the camera actually renders.
  - Compare with how the woman's `Dress`, `Hair` and `Legs` are revealed: the reveal may tween uniforms on specific named meshes, or on materials collected before your Man was added.
- Fix it so he appears with the same reveal timing, standing on the front dune crest at the woman's old spot, and stays visible when scrolling back to the top.
- Remove the debug logs after.

## 2. Rebuild the man from the woman's own meshes

The primitive man looks like a blocky, bald mannequin; this is not acceptable. Build the man by **deforming the original woman's meshes**, so he keeps the original's modelling quality, UVs and shading. Use this approach in both IntroScene2 (hero) and SceneWoman (interlude).

- **Dress becomes the coat:**
  - Clone its geometry.
  - For vertices in the top 30% of the Dress height, scale x by 1.28 (broader shoulders) and z by 1.1.
  - For vertices in the bottom 40%, scale x by 0.86 (a straighter coat, less flare).
  - Shorten the coat: move vertices below 45% of the height up so the hem ends at about 45% of total body height, pulling them toward the hem line instead of deleting them.
  - Material: solid dark blue `#010d6e` with a very subtle cream square weave (8% alpha, 4px squares), or plain `#010d6e` if the weave reads as noise. No dots.
- **Legs:**
  - Clone and scale x by 1.12.
  - Recolour near-black `#0b0b1a`.
  - Extend them so they meet the new coat hem.
- **Hair becomes short hair:**
  - Clone it and clamp every vertex to lie within a sphere around the head centre. The radius is 1.08 times the head radius, measured from the top-of-head Box3, and nothing hangs below the ear line.
  - The result is a short, close crop in near-black `#111111`.
  - If the woman has no separate head/skin mesh and the hair covers the head, keep the head shape the hair gives.
- **Placement:** keep his feet where hers were, at the same overall height plus 6%.
- **Remove** the primitive Man (`webgl/objects/Man.ts`) once this works.

## 3. Lamp-scene wall still has round dots

- At scroll about 22800, the navy wall behind the telescope is full of round blue dots.
- Find that texture (likely `floor_lamp_texture.webp`, or the wall material in `SceneLamp`).
- Replace it with square pixels: blue squares of 2 to 4 px on navy, at the same density. Draw it on a canvas, or run a pixelate pass that replaces each dot with a square.
- Check every remaining texture in `public/textures` for round dots and replace the dotted ones in the same way. List each one in the report.

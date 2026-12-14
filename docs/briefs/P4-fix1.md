# P4 fix round 1 (measured live; Home only, /about unchanged)

Passing: frame time 16.7 ms, no sideways scroll at 390, all bands in order, giant footer name, and the work section restyled. Fix these five:

1. **Bento colours (#college):** it still uses the /about palette (cream #FEF1D0 cards, ultramarine Papers card). On Home, use AMOGHA's: cards `#F4F4F5` with text `#131313` and a hairline `rgba(19,19,19,0.08)`, and the Papers card `#0A66FF` with white text. Keep the sizes.
2. **Footer helix is unreadable:** its dark ultramarine glyphs sit on #131313. Give `FooterHelix` the same `palette="dark"` treatment as `OrbitalType` (front `#E8E6F0`, back `rgba(232,230,240,0.35)`, highlight `#3D7BFF` and orange). Centre it in the footer row between the links and the giant name, at least 220×180.
3. **Capsule colours (#principles):** on Home, drop the cream/apricot stops. Use only the blue family plus one warm accent: `#0A66FF`, `#3D7BFF`, `#9DBBFF`, `#E9EEF9` and a single `#F5A623` stop in capsules 2, 5 and 8. Keep the same motion.
4. **Mobile hero name (390):** it breaks as "Om / M Doddamani". Make it break as "Om M / Doddamani": keep "Om M" together with a non-breaking space, and size it so "Doddamani" fits in one line within 342px.
5. **Mobile header (390):** the name and the "Contact me" button nearly touch. Below 640px, use 16px side padding, make the button 36px high with 14px text, and keep at least 12px between them.

Report to `C:\ommd3076\Proejcts\OM\docs\briefs\P4-fix1-report.md`.

# P3 fix round 1 (measured live at 1536x864)

The frame rate holds at 16.7 ms, and "Where I am now" with the clock is fine. Fix these two:

1. **The pill reel shapes are wrong.** The pills render as circles of about 130x130 px. In the reference (`refs/Screenshot 2026-11-24 224847.png`) every pill is a **tall capsule**:
   - About **190 px wide by 260 px tall** at 1536 wide, with `border-radius: 999px`.
   - The centre pill is **light grey #E9E9EB**, sized 190x260. It nests an **inset rounded square** of 160x150 px, `border-radius: 14px`, `#F4F2EE`, centred inside it.
   - In that card, the title is in the serif at 22px. The one-liner is 11px and clamped to 2 lines. The stack is 9px mono and clamped to 1 line. Nothing may be clipped mid-word or overflow the card. Shorten by clamping with an ellipsis, never by cutting.
   - The pills above and below are the same 190x260 capsules (blue #0A66FF and #131313).
   - Gap between pills: 24 px.
   - Keep the motion, the corner labels and the frame.
2. **The sphere is unreadable on the dark band.** Its glyphs are ultramarine on #131313. On Home only, pass a light palette to `OrbitalType`:
   - Text: `#E8E6F0` at the front and `rgba(232,230,240,0.35)` at the back.
   - Highlight cells: keep orange, and make the blue ones `#3D7BFF`.
   - Add a prop for this. `/about` keeps its current colours.
   - Same atlas pipeline, with the atlas built once per palette.

Do not touch any other band or `/about`. Report to `C:\ommd3076\Proejcts\OM\docs\briefs\P3-fix1-report.md`.

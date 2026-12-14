# N3 fix round 1 (measured live at 1536x864, IST 19:20)

The page holds 16.7 ms per frame, the IST time label is correct, the arc rises and flattens, and the ink reveal works. These pass. Fix only `src/components/about/SpiralClock.tsx`:

1. **The numerals are in the wrong places.** They are spread by arc length along the spiral, so they read in the wrong order around the dial: 12 sits at the left middle, "1" and "2" at the top, "4" in the centre, and "10", "11" and "12" overlap at the left edge. The hands themselves are correct (at 19:20 the hour hand points down-left and the minute hand down-right), so the numerals disagree with the hands. Do this instead, as R1 does:
   - Place numeral k (1 to 12) on the **clock angle** k × 30°, measured clockwise from straight up, as seen from the hand pivot (the spiral eye).
   - Put it at the point where a ray from the pivot at that angle **crosses the spiral's outermost turn**, pulled 18 px inward toward the pivot.
   - No two numerals may overlap. If a ray crosses the spiral within 40 px of the pivot, use the next turn outward.
2. **Add the orange second hand from R1:** a 1 px orange `#F5A623` line from the pivot to the tracer dot, drawn under the dot. Keep the comet trail on the spiral as it is.
3. The orange highlight must follow the new placement: it marks the numeral whose clock angle the second hand most recently passed. This is the same rule as before.

Everything else stays the same, including the same performance rules. Do not touch any other file. Report to `C:\ommd3076\Proejcts\OM\docs\briefs\N3-fix1-report.md`.

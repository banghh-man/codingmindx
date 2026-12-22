# Corrected micro:bit LED matrix

- Tool: built-in imagegen edit.
- Input: `public/microbit/hero-ribbon-v1.png`.
- Initial correction: `public/microbit/hero-ribbon-5x5-v2.png` (1536 × 1024, PNG with alpha).
- Current output after reducing shadows: `public/microbit/hero-ribbon-5x5-soft-v3.png` (1536 × 1024, PNG with alpha).
- Replaced the first carousel illustration. The original is retained.
- Visually verified five rows and five columns, 25 LED packages. Heart pattern: `01010 / 11111 / 11111 / 01110 / 00100`.

## Final prompt

Edit target: the provided hero image. Precise object correction only. Correct the micro:bit LED matrix in the CENTER of the black board: it must have EXACTLY 5 ROWS and EXACTLY 5 COLUMNS of individual square LED packages, total exactly 25 LEDs, no extra packages outside the matrix. Render them on the same PCB plane and perspective as the original. Light the 25 cells in this exact classic 5x5 heart pattern, where 1 is red lit and 0 is dim unlit: row1 01010; row2 11111; row3 11111; row4 01110; row5 00100. All 25 packages should be visible, even dim ones. Remove every existing LED and replace with this correct 5-by-5 matrix. Keep EVERYTHING ELSE identical: board outline, size and pose, black textured PCB surface, two buttons, gold oval at top, 5 gold contacts bottom, red corner accents, red silk ribbon shape and flowing position, shadows and red light bloom, original image composition and aspect ratio. Preserve the transparent background alpha, no solid background. No other new markings or text. Critically count 5 rows and 5 columns, not 6 or 7.

## Shadow reduction prompt (built-in imagegen edit)

Edit this image only to REDUCE SHADOWS as requested. Remove all large red blurry glow halos around the top of the black micro:bit board, red ribbon outer edges and gold contact edges. Remove most of the large red cloud beneath the board, leaving ONLY a very faint small soft contact shadow at 15% of current intensity. All outside pixels should be clean transparent alpha, not pink mist. Keep the board and ribbon themselves pixel-for-pixel unchanged: same exact position, size, textures, colors and perspective. Preserve EXACTLY 5 rows by 5 columns of square LEDs (25 total) and keep red heart pattern unchanged. Do NOT dim the red LEDs or red satin ribbon. Only remove outside bloom and reduce shadow. Maintain original transparent background, aspect ratio and dimensions. No new content.

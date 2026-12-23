# Connection banner v3

Final asset: `public/microbit/connection-banner-v3.png`.

Built-in imagegen edit of the user's supplied 2172 × 724 banner. The embedded CTA was removed so the website can render an accessible, clickable HTML button immediately below the subtitle. Both lesson 01 and the catalog use the shared `--course-banner-aspect` ratio on desktop. Mobile uses live text and a crop of the same artwork.

## Final edit prompt

Use case: precise-object-edit. Edit the supplied finished panoramic website banner. Make ONE surgical edit only: REMOVE the small red rounded button reading '</> Xem chương trình' at approximately x=623..911, y=401..455 in the 2172x724 source. Seamlessly restore the underlying black background and red ribbon curve where the button was. Do NOT relocate or redraw the button elsewhere; leave it entirely absent, since the website will provide a real button BELOW this banner. Preserve EVERYTHING else exactly: the Vietnamese headline 'Kết nối micro:bit.' with white/red letters, the subtitle 'Lắp bo mạch và thử chương trình đầu tiên.', the black/red/white ribbons, micro:bit, IObit board and USB cable, all colors and their exact position and scale. Keep the SAME panoramic 3:1 framing and original 2172x724 dimensions if possible. No crop, no composition changes, no zoom, no added text, no watermark. This must look identical to the source except that one embedded red call-to-action button is gone.

Implementation follows the user's subsequent clarification: the actual HTML button stays **inside the banner, directly below the subtitle**.

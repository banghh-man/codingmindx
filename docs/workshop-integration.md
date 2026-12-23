# Creative workshop integration

The workshop at `/lab` and `/learn?view=studio` now uses the implementation from
`../../xuong_sang_tao/codingmindx`.

`src/components/creative-workshop` contains the complete dependency tree of the
source workshop (`traffic.tsx`): 17 modules covering the 3D bench and shelf,
part models, circuit evaluation, mechanical assemblies, course templates,
MindBlocks, the runtime and the MakeCode controller. `index.tsx` adapts it to the
existing guide's session state. The original lesson components remain in place.

`src/app/creative-workshop.css` contains the source `microbit.css` and
`studio.css` rules scoped to `#creative-workshop`. Layout selectors for the source
application shell are stripped so the existing application shell and 80% scale
continue to apply. Keyframes are namespaced. The shelf's body portal uses the
separate `creative-workshop-ghost` class. Explicit shelf direction, banner
pseudo-element dimensions and dark toolbar/readout backgrounds prevent existing
lesson styles leaking into the imported workshop.

The additional source assets are `/mat.svg`, `/traces.svg`, `/microlab.svg` and
`/microlab-icon.svg`. Existing shared assets were identical and were preserved.
Package dependencies already matched. The source local-storage keys are retained
for saved benches, per-session programs and older mechanical project versions.

Validation: TypeScript, ESLint and production build passed. Browser checks covered
all seven session templates, adding parts by click and drag, zoom/fit/expanded
bench controls, MindBlocks start/stop, saved-bench reload, session isolation,
both workshop entry routes, catalog navigation and page widths of 1500, 1100,
768 and 390 pixels. The MakeCode iframe uses the source's external controller;
loading the editor requires access to `https://makecode.microbit.org`.

Lesson 01's "Bài tập trên lớp" tab reuses the workshop with `sessionId="01"`
and `embedded`. This renders the activity, editors, bench and save/reset controls
inside the lesson, without the standalone workshop banner or session navigation.
It is loaded on the first classwork visit and stays mounted across guide/classwork
switches to preserve unsaved work. Homework continues to use the separate
`Practice` page and course assignments. Browser checks confirmed that the starter
program displays the heart for A and smile for B, guide/classwork keyboard
navigation retains parts, and saving and MakeCode mode remain available.

The embedded variant uses `classwork-workshop.css`: one task/action bar above
equal-height programming and simulation panels. Three layout presets allocate
75%, 50% or 35% of the workspace to the editor; a pointer/keyboard separator
adjusts that ratio. The separator is hidden underneath an expanded bench and
has neutral hover styling. The editor can expand to the available workspace.
Small screens stack the panels and scroll categories horizontally.

The compact bench opens `floating-shelf.tsx` in a viewport portal. It defaults to
a 184 × 560 pixel vertical palette, with a horizontal alternative. Header dragging,
arrow keys and both bottom resize handles adjust its position and size within
the viewport. It remembers each orientation's size and its position while the
activity remains mounted. Adding parts, dropping them into the bench, clicking
outside and resetting the circuit keep it open; its close/toggle buttons dismiss
it. Vertical thumbnails and hover frames share 56 pixel rows. The standalone
workshop retains its original shelf and bench reset behavior.

The task bar's fullscreen toggle expands the entire embedded workshop, including
its instructions, both panes and the draggable shelf. It keeps the existing
component instances and 80% scale. Native document fullscreen is used when
available so body portals (the palette, drag ghost and Blockly widgets) remain
interactive; the workshop covers the viewport while unrelated UI is inert.
A viewport-only fallback is available when the browser disallows native
fullscreen. Exit, Escape and browser fullscreen exit restore page scrolling and
the prior inert/overflow state without resetting the activity.

Functional browser checks cover layout presets, pointer/keyboard resizing,
palette orientation and size retention, click/drag additions without dismissing
the palette, A/B LED outputs, editor switching, saved work, viewport bounds and
the standalone workshop. Production build, TypeScript and ESLint passed.

Lessons 02–05 share Lesson 01's navigation, MIBOT coach, step controls, reference
program layout and classwork workspace. `lesson-activities.ts` maps the teaching
lessons to traffic lights (10/5/10 seconds), rain, infrared and ultrasonic
activities. These are distinct from the workshop course's session numbering.
New lessons use the `-lesson-<id>-v1` storage suffix for circuits, MindBlocks and
MakeCode; Lesson 01 retains its original saved-work keys. Sensor circuits include
their signal and power connections, and ultrasonic simulation supplies an echo
pulse to the supported MakeCode interpreter.

The four HD banners from `Microbit-LAB-Banner-6x1.zip` are stored as
`public/microbit/banners/lesson-<id>-6x1-v2.webp`, mapped to lessons 02–05.
Each 1920×320 image is displayed whole at its native 6:1 ratio, including its
title and hardware. Accessible HTML headings remain available without duplicating
the artwork's text. On mobile, the program button sits beneath the image.
Lesson 01 retains the original `connection-banner-v3.png` image and its previous
presentation, as explicitly requested. Browser checks passed for
each new lesson's guide, coach, Scratch preview, activity output, fullscreen,
saved-work isolation and mobile layout. Interpreter checks verified rain/IR
digital readings and ultrasonic pulse conversion.

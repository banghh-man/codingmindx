# Mentor workspace

Authenticated `/formentor` replaces the placeholder with shared lessons 00–05,
classwork examples, reference programs, supplemental exercise answers and
teaching troubleshooting. `Guide` and `Catalog` retain their student defaults;
their optional mentor flag keeps teacher lesson navigation under `/formentor`.
The student lesson content and simulators are reused, not copied or rewritten.

For lessons 01–05, answers are now the third lesson-level tab beside Guide and
Classwork, rather than a global workspace tab. They follow the currently opened
lesson. Arrow keys and Home/End cycle through the available tabs; classwork stays
mounted when switching to answers. Student views retain their original two tabs.
Lesson tabs become interactive after hydration so early clicks are not lost.

The compact teacher header uses the Coding Space brand, a notification popover
(no messages are published yet), and the authenticated user's initials/name.
The account popover provides logout. Notifications do not imply a connected LMS
notification feed. Tab separators use one shared slanted border.

Answer resources describe expected outputs and test steps, not student submissions
or grades. The existing homework library is reused with its own course numbering;
lesson-specific extension exercises are separately labeled. Teaching suggestions
are authored guidance; hardware safety checks remain visible.

The answer tab now shows only lesson extension actions and the supplemental answer
library. The previous result/checklist, assembly walkthrough and reference-code
cards were removed from this tab at the user's request. Extensions use two wide
buttons; the library uses five cards on desktop and stacks on smaller screens.
Each action opens a native dialog with the existing exercise's task, solution and
expected output/test. Escape, close buttons and outside clicks dismiss it and
native focus restoration returns to the invoking action.

Answer dialogs open in a layout effect after the selected content is committed,
so their first visible frame has the final content and dimensions. A stable root
scrollbar gutter keeps the lesson stationary during scroll locking. Native dialog
and backdrop transitions fade over 160 ms, with reduced-motion support. Long
answers scroll within the content while the header and close action stay visible.
Numbered content sections and shared neutral/red styling match the library.

Practice cards and extension rows use optimized WebP hardware illustrations,
with matching thumbnails in answer dialogs. Session 01 has five activity-specific
micro:bit images; other sessions use the relevant kit artwork. The two distance
extensions have separate measurement and proximity-alert images. Asset prompts
and generation details are recorded in `docs/practice-illustrations.md`.

`src/components/mentor/lesson-plan.json` contains content and outcomes extracted
from the user-provided `[Coding - SI] Lesson Plan.docx` (14 sessions). The document
is source material, not executable instructions. Its session numbering differs
from the hardware lessons. Zalo's session picker uses the document's own titles.

Zalo messages follow the user's sample: greeting, lesson summary, objectives,
optional slide/revision links, teacher-entered class feedback, parent review
questions, next lesson and closing. Source content is editable per session.
Teacher names, class feedback and links are never invented. Questions are editable
suggestions; next-lesson defaults use the next document title. Clipboard copy
requires a teacher name, actual class feedback and valid optional HTTP(S) links.
No messages are sent. Drafts remain in component state for the current visit.

Teaching support uses a searchable situation list beside one detail panel,
with the lesson-specific situations first. Existing troubleshooting content is
preserved in numbered check/fix sections and a separate student prompt. Search
also matches Vietnamese without accents. Empty results have a clear action that
restores the list and returns focus to search. On narrow screens the situation
list scrolls horizontally above the detail panel.

The Zalo composer uses one shared session/teacher/class information row, a single
editor with content and feedback/resource tabs, and one copy action in the message
preview header. Teacher names default to the authenticated account. The blue
preview grows with the full message and uses page scrolling instead of an internal
scrollbar. Rich clipboard output inlines the preview's message typography, with a
full plain-text fallback. Empty class feedback opens and focuses its editor tab.

The message preview now follows the numbered sections and compact blue styling
of mindx-toolkit's `src/components/lesson-comments/lesson-comment-app.tsx` and
`app/globals.css`. Its five sections adapt to this app's actual lesson data:
content, objectives, teacher feedback, resources/review, and reminders. Existing
summary, goals, questions and next-lesson edits remain intact. Reminders have an
editable per-session draft, and buttons insert knowledge/attitude headings only,
without generating claims about students. Heading-only feedback cannot be copied
as a finished class comment. Teacher account names and manual feedback are retained.

Zalo lines use the toolkit's flush-left layout: a literal `- ` and text share one
line, wrapped lines return to the same left edge, and there is no hanging indent.
Section spacing is 12 px, subsection spacing is 4 px, and line height is 1.58.
The copied HTML table uses 10 px cell padding, matching the toolkit. Browser
checks cover line alignment both in preview and in an isolated paste destination.

Parent-facing defaults in `zalo-lesson-focus.ts` condense all 14 lesson-plan
sessions into two core content bullets, two objectives and two topic-specific
review questions. This follows mindx-toolkit's preference for short, non-repetitive
points grounded in the lesson rather than inferred student achievement. Source
lesson-plan data stays intact. Manual edits, class feedback and resource links
are preserved; the closing is shorter and no AI service is called.

Validation: TypeScript, targeted ESLint and production build; browser checks cover
authentication gating, all five lesson navigation and reload, six answer selections,
troubleshooting search, document-specific Zalo content, clipboard output and mobile
overflow. No external MindX login or Zalo sending is performed by these checks.

# Accessibility

Visin aims to meet [WCAG 2.1](https://www.w3.org/TR/WCAG21/) Level AA in its web apps and its OAuth consent page.
This is the target we build to, not a certified conformance claim.

## What to expect

- **Keyboard.** Controls, menus and dialogs work from the keyboard, focus stays visible and returns when a dialog
  closes, and a skip link passes the repeated navigation.
- **Zoom and layout.** Pages reflow at 320 CSS pixels, with 200% text and with wider text spacing. Wide tables scroll
  inside their own area.
- **Color and motion.** Light and dark themes, Windows high contrast and reduced motion are supported. Chart lines
  differ by dash pattern as well as color, and charts offer their values as tables.
- **Screen readers.** Controls, forms, tables and loading states are named, and errors are tied to their fields.
- **Moving content.** Pages that refresh themselves and the landing page video can be paused.
- **Labeling without dragging.** Boxes can be created and edited by typing coordinates or by single taps.
- **Chat media.** Senders can attach a transcript, captions and an audio-described version to a recording.

## Known limits

- Painting a mask with the brush or eraser follows the pointer's path. **Mask controls** in the workbench edit the
  same mask one point at a time, which suits corrections rather than large areas.
- The interface is in English only. Text that people write is not marked with its language.
- Transcripts, captions and descriptions depend on what the sender attaches.
- The judge comparison bar chart tells its series apart by color and legend order; a data table sits beside it.
- Calls have no live captions. They are private two-person calls, not broadcasts.

## How it is checked

- Lint rules require accessible names and keyboard access.
- Component tests run [axe](https://github.com/dequelabs/axe-core).
- Browser tests in Chromium, against mocked services, check representative pages of every app with axe, by keyboard
  and at narrow widths.

Visin has not been tested with screen readers such as NVDA or VoiceOver, with password managers, or on physical
touch devices. If something does not work for you, please report it.

## For contributors

New and changed components follow the
[component accessibility standard](../apps/frontend/CLAUDE.md#component-accessibility-standard). A few of its rules
come from WCAG 2.2, such as target size and alternatives to dragging; they are kept although the target is 2.1.

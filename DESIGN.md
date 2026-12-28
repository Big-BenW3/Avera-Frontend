# Avera design system

The approved HTML prototype in this task is the visual reference for the engineering workspace. This replaces the earlier warm/serif direction.

## Foundations

- Typography: locally hosted Plus Jakarta Sans. Sans-serif page titles, compact labels, clear weight hierarchy. DM Mono is retained for code; Newsreader is no longer the interface's display voice.
- Light: canvas `#f6f8fb`, surface `#ffffff`, ink `#1c293e`, border `#e2e8f0`, action blue `#174ee8`.
- Dark: canvas `#101722`, surface `#172130`, ink `#e3eaf5`, border `#2a3548`. Blue controls use `#2861ed`; text accents brighten for contrast.
- Restrained 9–12px corners, minimal shadow, 12–14px interface copy, 30px application titles. Forms keep labels above controls.
- Theme state remains owned by `lib/theme.tsx`; the prepaint script, cross-tab updates, and operating-system preference remain intact.

## Public experience

The hero photograph fills the entire width of the page without a rounded card. Navigation puts the logo at the left, section links in the center, and account actions at the right. Mobile navigation uses a second row for the section links.

The second section is a four-stage, scroll-driven story: propose, scope, build, release. Its illustrative screens stack as the visitor scrolls. Stage buttons provide direct access. Reduced-motion and short-viewport modes provide instant/manual transitions instead of a long animated sequence.

The hero uses `/images/engineering-office.jpg`. Account and onboarding pages use the distinct `/images/blue-architecture.jpg`. Source credits are in `public/images/CREDITS.md`. These assets and all fonts are local; no external image hotlinks are required.

## Product experience

A persistent project sidebar and workspace toolbar replace the former top-only navigation. Mobile navigation is a dismissible drawer. Projects use horizontal section navigation that wraps instead of forcing a horizontal scrollbar.

The overview, project cards, proposals, saved proposals, detail conversations, inbox, calls, assistant, profiles, settings, notifications, and search share the same surfaces and hierarchy. Project contents use live API resources. Invented prototype project members, release metrics, and activity are not injected into real accounts.

Tutorials are accessible from the sidebar and the overview. Six lessons save their step progress locally. Project-specific tutorial actions first ask the user to choose a real project, preserving the requested section.

## Motion and states

Hero entrances are sequenced once, with restrained transform/opacity motion. Scroll-story transforms run in requestAnimationFrame and clean up listeners. Routine app entries are brief and do not hide content while waiting for an intersection callback. Respect `prefers-reduced-motion` throughout.

Use loading skeletons, recoverable errors with retry controls, purposeful empty states, disabled pending actions, and concise confirmation messages. Dialogs lock background scrolling, trap focus, close with Escape, and restore focus to the trigger.

Scrollbar tracks and rounded thumbs use theme-specific colors. Only intentional regions, such as conversations, code, long dialogs, and the page itself, should scroll.

## Stylesheet ownership

- `app/globals.css`: existing utility and specialized integration styles, retained for compatibility.
- `app/prototype.css`: approved prototype visual rules, with local asset paths and no embedded media.
- `app/redesign.css`: production component integration, legacy token aliases, responsive corrections, and production states. Keep live component adjustments here rather than editing generated prototype rules.

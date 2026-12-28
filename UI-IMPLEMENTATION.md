# Approved UI implementation

The approved prototype has been translated into the Next.js application on `master`.

## Delivered

- Full-width photographic landing hero; centered public navigation; four-stage sticky workflow with stacked previews; FAQ and tutorial sections.
- Separate, locally served account-page photography; self-hosted fonts; light and dark themes.
- Responsive project sidebar, workspace search, notifications, and project navigation.
- Live overview and project browsing; proposal board, saved proposals, proposal details, comments, interest, and bookmarks.
- Project overview, roadmap, task board with task-creation dialog, planning canvas, repository editor, design references, team management, and activity.
- Tabbed messages, project calls, and engineering assistance; tabbed account preferences, security, and integration destinations.
- Six tutorials with locally saved progress and direct links into real project workflows.
- Consistent loading, empty, error, pending, focus, and scrollbar treatments.

## Existing service boundaries

The existing backend contracts, cookie authentication, MFA, password policy, password reset, authorization layouts, realtime subscription, repository editing, and project operations are retained. Prototype-only fictional projects and team updates are not used as live data.

Notification/assistant preference toggles retain the existing device-local persistence. Notification read state and account security actions call the API. GitHub and design connections remain project-scoped. Call creation/join uses the existing service; a LiveKit-compatible client is still required for actual audio/video. The redesign does not introduce a new calling stack.

## Validation

- `npm run check`: passed.
- `npm test`: 13 tests passed across two files, including malformed tutorial progress and lesson navigation.
- `npm run build`: production compilation and route generation passed.
- HTTP smoke check: 20 routes and local assets returned status 200.
- Browser review: landing page rendered with local photography and the approved layout.

Authenticated backend operations have not been verified end-to-end with a running backend. Photography attribution is recorded in `public/images/CREDITS.md`.

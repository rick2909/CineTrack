
# CineTrack – GitHub Copilot Instructions

## Project overview

CineTrack is an open-source Home Assistant custom integration
for tracking movies and TV shows.

It provides a dedicated Home Assistant sidebar application,
with optional Lovelace cards.

The integration manages:
- Movie and TV show metadata
- Watchlists and collections
- Viewing history
- Personal ratings
- Streaming availability
- Jellyseerr requests
- Letterboxd-assisted logging

## Architecture

Follow a modular monolith architecture.

Separate:
- Domain models and business rules
- Application services
- Infrastructure and storage
- External provider clients
- Home Assistant integration code
- Frontend application

Keep provider-specific implementation details outside
the core domain.

The frontend must communicate with the backend through
Home Assistant's WebSocket API and registered services.

Never call external provider APIs directly from the frontend.

## Backend requirements

- Python with type annotations.
- Follow current Home Assistant integration conventions.
- Use asynchronous I/O.
- Use Home Assistant's config entry lifecycle.
- Use ConfigFlow and OptionsFlow.
- Use Home Assistant Store for initial persistence.
- Implement versioned storage and migrations.
- Support graceful provider failures.
- Avoid blocking operations.
- Never log API keys or secrets.
- Keep secrets out of frontend responses.
- Include diagnostics redaction.

## Frontend requirements

- TypeScript with strict mode.
- Lit web components.
- Vite for building.
- Reusable components.
- Responsive desktop, tablet and mobile layouts.
- Use Home Assistant frontend conventions.

### Theme compatibility

This is mandatory.

- Use Home Assistant CSS variables.
- Respect the active HA theme.
- Support custom user themes.
- Support light and dark themes.
- Do not hardcode global colors.
- Do not force dark mode.
- Do not override global HA styles.
- Use HA typography and design tokens.
- Theme changes must be reflected automatically.

CineTrack may have its own layout and visual identity,
but must integrate naturally with Home Assistant.

## Credentials

Users provide their own API keys.

- TMDB key is required.
- Jellyseerr is optional.
- Letterboxd integration is optional.
- Never expose secrets to JavaScript.
- Never hardcode API keys.
- Use Home Assistant configuration storage.
- Support updating credentials through OptionsFlow.

## Development principles

- Do not implement unrelated features.
- Do not introduce unnecessary dependencies.
- Do not duplicate existing functionality.
- Prefer small, maintainable modules.
- Write tests for every business rule.
- Keep existing tests passing.
- Do not silently change public interfaces.
- Document architectural decisions.

## Agent workflow

Before implementation:

1. Inspect the existing repository.
2. Read relevant documentation.
3. Identify affected files.
4. Present a short implementation plan.
5. Identify potential compatibility issues.

During implementation:

1. Implement only the requested milestone.
2. Add or update tests.
3. Run relevant validation.
4. Fix regressions.
5. Update documentation.

After implementation, report:

- What was implemented
- Files changed
- Tests executed
- Test results
- Remaining limitations
- Recommended next task

## Required checks before committing or pushing

Run the full CI checks from the repository root:

```powershell
.\scripts\check.ps1
```

- Do not commit or push while it fails. A targeted test run is not enough.
- Home Assistant tests do not run natively on Windows; the script runs them
  in WSL. Do not skip them for that reason. If WSL is unavailable, say so.
- On Linux, run the commands listed in `docs/development.md`.
- When behaviour changes intentionally (permissions, error codes, public
  interfaces), search `tests/` and `docs/` for the old behaviour and update
  them in the same change.
- Commit the rebuilt bundles whenever frontend source changes.
- Pin any dependency that breaks CI through a new upstream release in
  `requirements-dev.txt`.

Never claim tests passed without actually running them.
Never invent Home Assistant APIs or provider endpoints.
Verify unfamiliar APIs against official documentation.

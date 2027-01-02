# Contributing

Thank you for helping improve CineTrack. Contributions should be focused,
reviewable and consistent with the existing Home Assistant integration.

Please read [Development](development.md) for the repository layout and
commands, and [Architecture](architecture.md) for technical boundaries.

## Before you start

- Search existing issues and pull requests.
- For a bug, reproduce it on the cleanest available test instance and collect
  the CineTrack and Home Assistant versions.
- For a feature, describe the user problem and proposed behaviour before
  implementing an internal design.
- Do not include API keys, tokens, passwords, personal media lists or private
  letters or exports in issues or pull requests.

Use the GitHub issue templates for bugs, feature proposals and translations.

## Branch and pull request workflow

1. Create a focused branch from `develop`.
2. Keep application behaviour changes separate from documentation-only work.
3. Add or update the smallest relevant test set.
4. Run local validation and verify generated frontend bundles.
5. Open a pull request using the matching feature, bug-fix or translation
   template, selecting `develop` as the base branch.
6. Link a related issue when one exists and describe compatibility risks.

GitHub initially selects `main` as the pull request base because it is the
repository's default branch. Select `develop` instead for ordinary contributions.
The maintainer promotes tested changes from `develop` to `main` for a release;
those pull requests should target `main`. Merging does not itself publish a
release.

Do not change integration behaviour, dependencies, versions or release
metadata merely to satisfy a documentation or contribution task.

## Code quality

- Follow the existing Python, Lit and TypeScript patterns.
- Keep Python type-annotated and asynchronous.
- Keep provider-specific schemas outside the domain and application services.
- Preserve the Home Assistant theme and use HA CSS variables in the frontend.
- Never expose credentials or private provider payloads to the frontend.
- Avoid unrelated formatting or refactoring.
- Update directly related documentation and changelog entries when behaviour
  changes.

## Testing

Run the relevant test commands from [Development](development.md). Tests should
cover the behaviour introduced or changed by the pull request and should not
require live provider credentials.

Frontend-only changes still need frontend tests, type checking and both
production builds. Translation-only changes should verify the relevant files
and, where practical, the interface context; unrelated backend tests are not
required.

## Translations

CineTrack has separate translations for the Home Assistant integration and
the frontend sidebar and dashboard cards:

- `custom_components/cinetrack/strings.json` is the integration's English
  source for setup, options, entities, action names and fields, and errors.
- `custom_components/cinetrack/translations/en.json` and `nl.json` are the
  shipped Home Assistant translations. Action definitions and selector
  configuration live in `custom_components/cinetrack/services.yaml`.
- `frontend/src/translations/en.json` is the frontend English source catalog.
  Its English text is both the key used in code and the value. The
  corresponding `nl.json` contains Dutch values for the same keys.

The frontend automatically includes JSON catalogs in that directory at build
time. It uses the Home Assistant user's language, tries a regional catalog
(for example `nl-be.json`) and then its base language (`nl.json`), and falls
back to English for any missing message. Changes to the Home Assistant
language are reflected without reloading CineTrack.

### Add or update a translation

1. For Home Assistant integration text, copy the English
   `custom_components/cinetrack/translations/en.json` to
   `custom_components/cinetrack/translations/<locale>.json` and translate its
   values. Keep the nested keys and structure unchanged. For new source text,
   update both `strings.json` and `translations/en.json`, and update other
   language files accordingly.
2. For sidebar and card text, copy `frontend/src/translations/en.json` to
   `frontend/src/translations/<locale>.json` and translate its values, not its
   keys. Use a lowercase language code such as `nl` or a hyphenated regional
   code such as `nl-be`; no code registration is necessary. A partial frontend
   catalog is allowed, but missing entries display in English (or the base
   language for a regional catalog).
3. Keep placeholders such as `{title}`, `{count}`, and `{status}` exactly as
   written; they may be reordered to suit the language. Preserve any other
   formatting and the original meaning. Review translations in their actual
   interface context.
4. To add a frontend message, add its English text as both key and value in
   `frontend/src/translations/en.json`, use that key with `localize` or
   `localizeFormat` in the component, and update the Dutch catalog. Prefer
   complete translatable sentences and named placeholders to concatenating
   translated fragments.
5. Run the checks below. Rebuild and include both production bundles whenever
   frontend catalogs or code change.

No translation platform or automated translation workflow is configured in
this repository.

### Validate translations

- From `frontend`, run `npm test` and `npm run build`. The tests check
  frontend catalog keys and placeholders, Dutch completeness, integration
  catalog keys and placeholders, and action names. The build also type-checks
  and writes both frontend bundles. See [Development](development.md) for setup.
- Load the integration in a Home Assistant test instance configured for the
  target language. Verify configuration, options, sensors, actions, sidebar
  and cards as applicable, and note any manual checks not performed.

Do not translate key names or remove replacement placeholders.
Provider-supplied metadata depends on the provider's language coverage.
Home Assistant's custom-card picker registration text is static and remains
English; this does not prevent translating the cards themselves.

## Reporting bugs

Use the bug report issue form and include:

- CineTrack and Home Assistant versions.
- Installation method.
- Exact reproduction steps.
- Expected and actual behaviour.
- Relevant redacted logs or screenshots.

## Proposing features

Use the feature request issue form. Explain the problem or need first, then
the proposed behaviour. Alternatives and known limitations help maintainers
evaluate the proposal.


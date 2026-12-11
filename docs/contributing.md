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

1. Create a focused branch from `develop` once it exists.
2. Keep application behaviour changes separate from documentation-only work.
3. Add or update the smallest relevant test set.
4. Run local validation and verify generated frontend bundles.
5. Open a pull request using the matching feature, bug-fix or translation
   template, targeting `develop` once it exists.
6. Link a related issue when one exists and describe compatibility risks.

Until `develop` is created after the initial release pull request is merged,
coordinate the target branch with the maintainer. The maintainer promotes
tested changes from `develop` to `main` for a release. Merging does not itself
publish a release.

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

CineTrack currently uses Home Assistant translation files for integration
configuration, options, sensor names and setup errors.

The source files are:

- `custom_components/cinetrack/strings.json` - integration source strings.
- `custom_components/cinetrack/translations/en.json` - English translation
  matching the source strings.
- `custom_components/cinetrack/services.yaml` - Home Assistant action names
  and field descriptions.

The integration sidebar frontend is largely written with English interface
text and does not currently contain a separate frontend translation framework.
Do not add translated interface text to new locations unless the relevant
frontend and backend localization mechanism is updated consistently.

### Add or update a translation

1. Identify missing or incorrect text in the Home Assistant setup, options,
   entity or action interface.
2. Use `strings.json` and the English `translations/en.json` to confirm the
   source meaning and existing key.
3. Add a matching locale directory entry under
   `custom_components/cinetrack/translations/<locale>.json`.
4. Preserve all existing keys, JSON structure, placeholders and formatting.
5. Preserve the original meaning and make the wording natural in the target
   interface context.
6. If updating `strings.json`, keep `translations/en.json` consistent unless
   maintainers explicitly separate source and translated text.

No translation platform or automated translation workflow is configured in
this repository.

### Validate translations

- Validate JSON syntax with an available JSON parser or editor.
- Check that locale keys match the source keys.
- Load the integration in a Home Assistant test instance configured for the
  target language.
- Verify configuration, options, sensors and actions in context.
- Review placeholders such as `{count}`, `{name}` or `%(name)s` if present.

Do not translate key names or remove replacement placeholders.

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


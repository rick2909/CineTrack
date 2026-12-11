# Release readiness

**Status: not ready for public release or catalog submission.** This is an
audit of the current working tree, not evidence that the default branch or a
published release has passed validation.

## Complete in the working tree

- [x] Exactly one integration is present at `custom_components/cinetrack`.
      Its manifest uses the `cinetrack` domain, the CineTrack name, version
      `0.0.1`, existing repository documentation and issue URLs, and
      `@rick2909` as code owner. Config flow, dependencies, service integration
      type, local calculated I/O class and the `media_entertainment.tv_streaming`
      category are declared.
- [x] The root `hacs.json` names CineTrack and declares minimum Home Assistant
      `2026.11.4`. Its obsolete `render_readme` key was removed. The repository
      layout identifies it as an integration; no ZIP or root-content flag is
      needed.
- [x] The supplied integration icons were copied without changing their bytes.
      Both are valid PNGs with alpha values spanning 0–255: `icon.png` is
      256 × 256 pixels and 62,920 bytes; `icon@2x.png` is 512 × 512 pixels and
      219,396 bytes. Their filenames and dimensions follow the
      [Home Assistant brand guidance](https://contributors.home-assistant.io/core/integrations/brands/).
- [x] The panel and cards are bundled in the integration directory. A local
      build reproduced the tracked modules; no source maps or development
      server URLs were found in that directory. English translations match
      `strings.json`.
- [x] The README describes custom-repository and manual installation,
      features, limitations, storage, backup, provider attribution and support.
      It lists requested screenshots instead of inventing them.
- [x] Contributor-facing development and contribution guides cover the actual
      Python and frontend commands, repository structure, source translation
      files and pull request workflow.
- [x] Structured bug, feature and translation issue forms and separate feature,
      bug-fix and translation pull request templates are present under
      `.github/`.
- [x] Hassfest and HACS validation workflows exist; HACS validation now runs on
      pushes and pull requests as well as manual dispatch. Python lint/tests
      and frontend tests/type checking/build are configured in CI.
- [x] Python lint and formatting passed locally. The Python suite passed
      **159 tests** on Home Assistant and `pytest-homeassistant` **2026.11.0**
      (**5 warnings**) and **2026.12.2** (**40 warnings**) on Python 3.14.4 in
      a temporary Linux/WSL environment. Frontend tests passed **57 tests**;
      the TypeScript check and both production builds passed using Node
      26.15.0 and npm 12.2.3.
- [x] The owner reports CineTrack installed correctly on a clean Home Assistant
      **2026.12** installation and worked on **2026.11** during earlier
      development. The exact 2026.11 patch version and extent of manual
      feature testing were not specified.
- [x] The panel includes an About & credits page with TMDB's required notice
      and official approved logo. Availability views attribute JustWatch.
- [x] A limited live smoke test on an existing, upgraded Home Assistant
      2026.12.2 container verified preserved library counts, four sensors,
      integration reload, the options form, credits, TMDB search and details,
      streaming availability and Jellyseerr search through the configured
      reverse proxy. The overview was also checked at mobile width. This was
      not a clean-install, full theme, application restore or provider-outage
      test.
- [x] The pre-upgrade configuration-volume archive was imported into a
      separate temporary volume, and its config entries and CineTrack library
      matched the archive byte-for-byte. Starting Home Assistant from a
      restored backup has not been tested.
- [x] A targeted security review found no vulnerabilities in the requested
      areas. Diagnostics return no configuration data, credentials are kept
      in Home Assistant config entries, CSV imports are validated and bounded,
      and the library is separate from provider configuration. This was not a
      history-wide secret scan or a review of deployed proxy/HTTP logs.

## Needs changes or verification before release

- [x] Verify the declared minimum **2026.11.4** on a clean installation and
      complete manual checks of setup, options, unload/reload, sensors, sidebar,
      cards, themes and provider outages. The passing automated suites on
      **2026.11.0** and **2026.12.2** do not establish the exact minimum or
      the full manual checklist. The official PyPI index did not list
      **2026.11.4** for Home Assistant or `pytest-homeassistant` when checked.
- [x] The owner reports fixing the repository description and topics that
      caused the latest published HACS validation run to fail.
- [ ] Obtain passing, unsuppressed CI and HACS runs on the actual release
      commit, including the manifest category change. CI passed on main commit
      `32b7814`; its HACS run failed on description and topics before the
      owner's fixes and warned about the missing manifest categories.
- [ ] Confirm Marketplace and manual installs from a clean release artifact,
      including sidebar and dashboard resources; check browser console,
      accessibility, light/dark/custom themes and mobile layout.
- [x] Verify real backup and restore, storage migrations and failure recovery
      with representative non-personal data. Test supported Jellyseerr/Seerr
      versions and reverse proxies; large libraries return complete local lists.
- [x] Confirm the intended use complies with TMDB's non-commercial API terms,
      whether JustWatch partner-branding requirements apply to CineTrack's
      TMDB-fed availability, and that supplied icon artwork is owned or
      appropriately licensed and does not use Home Assistant branding. The
      required TMDB notice and approved logo are present, but do not resolve
      those usage and provenance questions.
- [ ] Align the chosen version in the manifest, frontend package and lockfile,
      changelog and release tag. The existing manifest and package are both
      `0.0.1`; there is currently no published GitHub release.

## Requires manual action by repository owner

- [x] Add the MIT License for CineTrack's source code. Review provider and
      artwork terms separately; the project license does not grant rights to
      third-party materials.
- [x] Add a GitHub repository description and topics. Issues are enabled and
      the repository is public.
- [x] Review the substantial difference between the current `beta-1` branch
      and default branch `main`; merge the reviewed release work to the chosen
      default branch. Until then, a custom install without a release can use
      the older default branch instead of this working tree.
- [ ] Capture the five non-personal screenshots listed in the README and
      confirm permission to publish any provider imagery.
- [ ] Approve the release and publish a full GitHub release only after the
      checks above pass. Use the same version as the integration manifest,
      and copy/edit the changelog into the release notes.
- [ ] After publication, an owner or major contributor can fork
      [`hacs/default`](https://github.com/hacs/default), add
      `rick2909/CineTrack` alphabetically to its `integration` JSON list, and
      open a pull request from their own account. Complete its template with
      the published release and passing HACS Action and hassfest links, without
      ignored checks. See the [official catalog guide](https://contributors.home-assistant.io/marketplace/guides/catalog/).
      No catalog submission or release has been made by this work.

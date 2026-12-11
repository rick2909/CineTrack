# Release readiness

**Status: not ready for public release or catalog submission.** This is an
audit of the current working tree, not evidence that the default branch, a
published release, or GitHub Actions has passed validation.

## Complete in the working tree

- [x] Exactly one integration is present at `custom_components/cinetrack`.
      Its manifest uses the `cinetrack` domain, the CineTrack name, version
      `0.0.1`, existing repository documentation and issue URLs, and
      `@rick2909` as code owner. Config flow, dependencies, service integration
      type and local calculated I/O class are declared.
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
- [x] Hassfest and HACS validation workflows exist; HACS validation now runs on
      pushes and pull requests as well as manual dispatch. Python lint/tests
      and frontend tests/type checking/build are configured in CI.
- [x] Python lint and formatting passed locally. The Python suite passed
      **156 tests** in an isolated Linux Home Assistant 2025.7.4 container.
      Frontend tests passed **56 tests** and the production build and
      TypeScript check passed under Node 26.15.0 and npm 12.2.3.
- [x] A targeted security review found no vulnerabilities in the requested
      areas. Diagnostics return no configuration data, credentials are kept
      in Home Assistant config entries, CSV imports are validated and bounded,
      and the library is separate from provider configuration. This was not a
      history-wide secret scan or a review of deployed proxy/HTTP logs.

## Needs changes or verification before release

- [ ] Verify Home Assistant **2026.11.4** on a clean installation and test a
      current supported version: setup, options, unload/reload, sensors,
      sidebar, cards, themes and provider outages. The existing Python test
      dependencies instead pin Home Assistant **2025.7.4** and Python 3.13.
      Migrate the tests and CI to a verified test harness for the declared
      minimum and appropriate Python version; do not treat the older baseline
      as proof of compatibility. In this environment the public package index
      did not provide `homeassistant==2026.11.4` or
      `pytest-homeassistant==2026.11.4`; verify package availability in the
      intended CI environment before pinning them.
- [ ] Confirm the Python suite on the declared minimum.
      The local Windows Python run failed during fixture setup because
      `pytest-socket` blocks Windows' event-loop socket pair; the Linux
      2025.7.4 run passed but does not validate the declared minimum.
- [ ] Obtain passing, unsuppressed HACS Action and hassfest runs on the actual
      release commit. Their presence in the repository is not a passing run.
- [ ] Confirm Marketplace and manual installs from a clean release artifact,
      including sidebar and dashboard resources; check browser console,
      accessibility, light/dark/custom themes and mobile layout.
- [ ] Verify real backup and restore, storage migrations and failure recovery
      with representative non-personal data. Test supported Jellyseerr/Seerr
      versions and reverse proxies; large libraries return complete local lists.
- [ ] Review TMDB and JustWatch attribution, branding and image-use terms for
      the intended distribution. Confirm the supplied icon artwork is owned or
      appropriately licensed and does not use Home Assistant branding.
- [ ] Align the chosen version in the manifest, frontend package and lockfile,
      changelog and release tag. The existing manifest and package are both
      `0.0.1`; there is currently no published GitHub release.
- [ ] Ensure all required files, particularly the new `brand/` assets and
      production bundles, are committed on the release commit. The supplied
      root-level `brand/` files are untracked originals and were not removed.

## Requires manual action by repository owner

- [x] Add the MIT License for CineTrack's source code. Review provider and
      artwork terms separately; the project license does not grant rights to
      third-party materials.
- [ ] Add a GitHub repository description and topics. Issues are enabled and
      the repository is public.
- [ ] Review the substantial difference between the current `beta-1` branch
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

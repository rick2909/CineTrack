# Development

This guide describes the current CineTrack repository and the commands used
to build and test it. For the system design, see
[Architecture](architecture.md). For external contribution expectations, see
[Contributing](contributing.md).

## Requirements

- Python 3.14 is used by the CI workflow.
- The Python development dependencies are listed in `requirements-dev.txt`.
- Node.js 26 and npm 12.2.3 are used by the CI workflow.
- A Git checkout of this repository.

The committed frontend bundles under
`custom_components/cinetrack/frontend/` must be updated when frontend source
changes.

## Repository layout

```text
custom_components/cinetrack/  Home Assistant integration and production bundles
frontend/src/                 Lit components and TypeScript source
tests/                        Python integration and domain tests
docs/                         Technical and contributor documentation
.github/workflows/            CI, HACS validation and release workflows
```

The integration currently uses Home Assistant Store-based local persistence,
authenticated per-user WebSocket and action access, TMDB, optional Jellyseerr,
and an assisted Letterboxd CSV workflow. Provider details and secrets remain
outside frontend responses and local personal records.

## Python setup

From the repository root:

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt
```

Run Python linting and formatting checks:

```powershell
ruff check .
ruff format --check .
```

Run the Python tests:

```powershell
pytest
```

Add or update tests in `tests/` for application behaviour and regressions.
Tests must not require live TMDB, Jellyseerr or Letterboxd credentials.

## Frontend setup

Install the locked frontend dependencies and run checks:

```powershell
cd frontend
npm ci
npm test
npm run typecheck
npm run build
cd ..
```

`npm run build` performs strict TypeScript checking, builds the sidebar panel,
and builds the optional dashboard cards. It writes both production bundles
to `custom_components/cinetrack/frontend/`.
The About page's version is embedded from the integration manifest during the
frontend build, so rebuild the bundles when the manifest version changes.

To run frontend tests without rebuilding:

```powershell
cd frontend
npm test
```

Do not edit the generated JavaScript bundles directly.

## Home Assistant testing

The repository does not currently include a checked-in local Home Assistant
container configuration or Podman script. Use a separate Home Assistant
test instance or development container for manual setup, reload, sidebar,
card and provider testing.

Before manual testing:

1. Install the working tree as a custom integration.
2. Back up the test instance and its `.storage` directory.
3. Configure a test TMDB key.
4. Add the integration under **Settings → Devices & services**.
5. Rebuild and copy the frontend bundles after frontend changes.

Do not test provider credentials or personal data in a shared or public
instance.

## Validation

The CI workflow runs:

```text
ruff check .
ruff format --check .
pytest
npm test
npm run build
hassfest
HACS validation
```

Before pushing, run the test, lint and build checks. On Windows, one script
runs them all, using WSL (Ubuntu with Python 3.14) for the Python checks
because Home Assistant tests need Linux:

```powershell
.\scripts\check.ps1
```

Use `-Distro <name>` for another WSL distribution. Hassfest and HACS validation
only run in CI. The committed frontend bundles must have no uncommitted build
differences.

CI and HACS validation run on pull requests and on pushes to `main`. Pushes to
other branches are checked through their pull requests, not by separate push
runs. HACS validation also supports manual dispatch.

## Publishing a release

After the release-readiness checklist and CI/HACS checks pass on the intended
commit, use **Actions → Release → Run workflow** and select `main`.
The workflow must first exist on the default branch for manual dispatch to be
available. It requires successful push runs of both CI and HACS validation on
the exact selected `main` commit; pull request checks alone do not satisfy this
requirement. It publishes immediately, tagging the selected commit with the
exact manifest version and using that version's changelog section as notes.
Versions with a prerelease suffix, such as `1.0.0-rc-2`, are marked as
prereleases. The workflow checks that the manifest, frontend package and
lockfile versions match, and refuses an existing tag. It verifies existing
CI/HACS runs but does not run the checks itself.

If publication fails after tag creation, the tag remains; inspect the run and
the tag before recovering the release. The workflow does not overwrite tags.

## Repository protections

Keep `main` as the default branch; use pull requests from `develop` to `main`
to prepare releases. GitHub selects the default branch as the base for new
pull requests, so contributors must select `develop` for ordinary changes.
In GitHub repository settings, protect both branches:

- Require pull requests and the `frontend`, `python`, `validation`, and `hacs`
  status checks. Configure zero required approvals while there is only one
  maintainer, and consider independent review when another reviewer is available.
- Block force pushes and branch deletion. Apply protections to administrators
  where practical; document and limit any emergency bypass.
- Enable Dependabot alerts, secret scanning and push protection where available,
  and private vulnerability reporting. Enable two-factor authentication on
  maintainer accounts.
- Use read-only default GitHub Actions token permissions; the release job
  explicitly requests the write permission it needs. Review third-party
  actions and pin them to verified commit SHAs where practical.

These are owner-managed GitHub settings, not protections enabled by this file.
If protecting release tags, allow the release workflow to create new tags while
preventing updates and deletion; test the rules before publishing.

## Debugging

- Use Home Assistant logs for setup, reload and provider errors.
- Remove API keys, tokens, personal titles and user details before sharing
  logs or screenshots.
- Use browser developer tools to inspect WebSocket and panel errors.
- Use the diagnostics integration output to validate redaction, without
  exposing or copying credentials.
- Provider outages must not remove or replace local tracking data.
- Storage problems require a backup restore or a compatible CineTrack version;
  do not delete `.storage/cinetrack.library` as a first debugging step.


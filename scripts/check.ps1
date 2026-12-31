# Runs the CI test, lint and build checks. Home Assistant tests need Linux,
# so on Windows the Python checks run inside WSL.
param([string]$Distro = "Ubuntu")

# Rely on exit codes: Windows PowerShell treats redirected stderr as an error.
$ErrorActionPreference = "Continue"
$root = Split-Path $PSScriptRoot

function Invoke-Step([string]$Name, [scriptblock]$Command) {
    Write-Host "`n== $Name ==" -ForegroundColor Cyan
    & $Command
    if ($LASTEXITCODE -ne 0) {
        Write-Host "FAILED: $Name" -ForegroundColor Red
        Pop-Location
        exit 1
    }
}

# Keep this bash script free of double quotes: Windows PowerShell strips them.
$python = @'
set -e
venv=$HOME/.cache/cinetrack-venv
python3 -c 'import sys; sys.exit(sys.version_info[:2] != (3, 14))' ||
    { echo Python 3.14 is required in WSL; exit 1; }
if [ ! -x $venv/bin/pip ]; then
    python3 -m venv --clear --without-pip $venv
    curl -sSfL https://bootstrap.pypa.io/get-pip.py | $venv/bin/python - -q
fi
. $venv/bin/activate
python -m pip install -q -r requirements-dev.txt
ruff check .
ruff format --check .
pytest -p no:cacheprovider
'@ -replace "`r", ""

Push-Location $root
Invoke-Step "Python (WSL)" { wsl -d $Distro --cd $root --exec bash -c $python }

Set-Location (Join-Path $root "frontend")
Invoke-Step "npm ci" { npm ci }
Invoke-Step "Frontend tests" { npm test }
Invoke-Step "Frontend build" { npm run build }

Set-Location $root
Invoke-Step "Committed bundle is up to date (stage or commit rebuilt files)" {
    git -c core.safecrlf=false --no-pager diff --stat --exit-code -- custom_components/cinetrack/frontend
}
Pop-Location
Write-Host "`nAll checks passed." -ForegroundColor Green

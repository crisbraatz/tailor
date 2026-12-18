# tailor installer for Windows.
# Usage (PowerShell): irm https://raw.githubusercontent.com/crisbraatz/tailor/main/install.ps1 | iex
#
# What it does, in order:
#   1. Checks git and Node.js LTS (asks before installing or updating them; stops if you say no).
#   2. Downloads the latest tailor release into %USERPROFILE%\.tailor\app.
#   3. Runs `tailor install`, which adds tailor to your PATH and links it into your AI tools.
# It sends nothing anywhere and never touches your projects.

& {
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$TailorHome = if ($env:TAILOR_HOME) { $env:TAILOR_HOME } else { Join-Path $env:USERPROFILE '.tailor' }
$TailorRepo = if ($env:TAILOR_REPO) { $env:TAILOR_REPO } else { 'https://github.com/crisbraatz/tailor.git' }

function Exit-Tailor([string] $Message) {
    throw "tailor: $Message"
}

function Write-Info {
    [Diagnostics.CodeAnalysis.SuppressMessageAttribute('PSAvoidUsingWriteHost', '', Justification = 'User-facing CLI messages belong on the host.')]
    param([string] $Message)

    Write-Host $Message
}

function Write-Caution([string] $Message) {
    Write-Warning $Message
}

function Confirm-Action([string] $Question) {
    if ($env:TAILOR_ASSUME_YES -eq '1') {
        return $true
    }

    if ($env:TAILOR_ASSUME_NO -eq '1') {
        return $false
    }

    $answer = Read-Host "$Question [y/N]"
    return $answer -match '^(y|yes)$'
}

function Test-VersionAtLeast([string] $Actual, [string] $Required) {
    return ([version] (ConvertTo-PlainVersion $Actual)) -ge ([version] (ConvertTo-PlainVersion $Required))
}

function ConvertTo-PlainVersion([string] $Value) {
    $match = [regex]::Match($Value, '\d+(\.\d+){1,3}')
    if (-not $match.Success) {
        return '0.0'
    }

    return $match.Value
}

function Invoke-TwiceOnFailure([scriptblock] $Action) {
    try {
        return & $Action
    }
    catch {
        Write-Caution "first attempt failed, retrying once: $($_.Exception.Message)"
        return & $Action
    }
}

function Get-LatestSemVer([string[]] $Refs) {
    $versions = $Refs |
        ForEach-Object { ($_ -split 'refs/tags/')[-1] } |
        Where-Object { $_ -cmatch '^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$' } |
        ForEach-Object { [version] ($_.TrimStart('v')) } |
        Sort-Object -Descending

    if ($versions) {
        return "$($versions | Select-Object -First 1)"
    }

    return ''
}

function Invoke-Git([string[]] $GitArguments) {
    # Native tools write progress and notes to stderr; under 'Stop', Windows PowerShell 5.1 turns that
    # into a terminating error. Functions that run native tools use 'Continue' and check exit codes.
    $ErrorActionPreference = 'Continue'
    $output = & git @GitArguments 2>&1 | ForEach-Object { "$_" }
    if ($LASTEXITCODE -ne 0) {
        throw "git $($GitArguments -join ' ') failed: $output"
    }

    return $output
}

# BEGIN git-check (keep identical in install.ps1)
function Get-GitInstalledVersion {
    $ErrorActionPreference = 'Continue'
    $raw = (& git --version) 2>$null
    return ConvertTo-PlainVersion "$raw"
}

function Get-GitOfficialVersion {
    try {
        $refs = Invoke-Git @('ls-remote', '--tags', '--refs', 'https://github.com/git/git', 'v*')
        return Get-LatestSemVer $refs
    }
    catch {
        return ''
    }
}

function Get-GitPackagedVersion {
    $ErrorActionPreference = 'Continue'
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        return ''
    }

    $info = winget show --id Git.Git --exact --accept-source-agreements 2>$null | Out-String
    $match = [regex]::Match($info, '(?m)^\s*Version:\s*([\d.]+)')
    if ($match.Success) {
        return $match.Groups[1].Value
    }

    return ''
}

function Confirm-GitAdministration([string] $Action) {
    Write-Info "tailor would run: winget $Action --id Git.Git --exact"
    Write-Info 'The Git installer may ask for administrator rights (a Windows UAC prompt).'
}

function Install-GitPackage([string] $Action) {
    $ErrorActionPreference = 'Continue'
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Exit-Tailor 'winget is not available; install Git from https://git-scm.com and run again.'
    }

    winget $Action --id Git.Git --exact --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -ne 0) {
        Exit-Tailor "git $Action failed."
    }

    $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machinePath;$userPath"
}

function Confirm-Git {
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        Write-Info 'git is required and is not installed.'
        Confirm-GitAdministration 'install'
        if (-not (Confirm-Action 'Install git now?')) {
            Exit-Tailor 'git was not installed; nothing was changed.'
        }

        Install-GitPackage 'install'
        if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
            Exit-Tailor 'git is still not available; open a new terminal and run again.'
        }

        return
    }

    $installed = Get-GitInstalledVersion
    $packaged = Get-GitPackagedVersion
    if ($packaged -and -not (Test-VersionAtLeast $installed $packaged)) {
        Write-Info "git $installed is installed; $packaged is available."
        Confirm-GitAdministration 'upgrade'
        if (-not (Confirm-Action 'Update git now?')) {
            Exit-Tailor 'git was not updated; nothing was changed.'
        }

        Install-GitPackage 'upgrade'
        $installed = Get-GitInstalledVersion
    }

    $official = Get-GitOfficialVersion
    if ($official -and -not (Test-VersionAtLeast $installed $official)) {
        Write-Caution "git $installed is the newest your system offers, but the official latest is $official."
    }
}
# END git-check

# BEGIN node-check (keep identical in install.ps1)
function Test-NodeRuntime {
    $ErrorActionPreference = 'Continue'
    foreach ($tool in 'node', 'npm', 'npx') {
        if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { return $false }
    }
    $runtime = & node -p "process.versions.node" 2>$null
    if ($LASTEXITCODE -ne 0 -or $runtime -notmatch '^26\.[0-9]+\.[0-9]+$') { return $false }
    foreach ($tool in 'npm', 'npx') {
        $actual = & $tool --version 2>$null
        if ($LASTEXITCODE -ne 0 -or $actual -notmatch '^11\.[0-9]+\.[0-9]+$') { return $false }
    }
    return $true
}

function Assert-TailorRuntime {
    if ($env:TAILOR_SKIP_GIT_CHECK -ne '1' -and (-not (Get-Command git -ErrorAction SilentlyContinue) -or
        (Get-GitInstalledVersion) -notmatch '^2\.' -or -not (Test-VersionAtLeast (Get-GitInstalledVersion) '2.28.0'))) {
        Exit-Tailor 'Git 2.x (2.28+) must be first on PATH.'
    }
    if ($env:TAILOR_SKIP_NODE_CHECK -ne '1' -and -not (Test-NodeRuntime)) {
        Exit-Tailor 'Use Node.js 26.x with npm and npx 11.x.'
    }
}

function Confirm-NodeRuntime {
    if ($env:TAILOR_SKIP_NODE_CHECK -eq '1' -or (Test-NodeRuntime)) { return }
    Write-Info 'Node.js 26.x with npm and npx 11.x is required.'
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Exit-Tailor "winget is not available; install Node.js 26.x manually and run again."
    }

    $installCmd = 'winget install --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements'
    Write-Info "tailor would run: $installCmd"
    Write-Info 'The Node.js installer may ask for administrator rights (a Windows UAC prompt).'
    if (-not (Confirm-Action 'Install or update Node.js LTS now?')) {
        Exit-Tailor 'Node.js LTS was not installed; nothing was changed.'
    }
    & winget install --id OpenJS.NodeJS.LTS --exact --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -ne 0) {
        Exit-Tailor 'Node.js installation failed.'
    }
    $machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $env:Path = "$machinePath;$userPath"
    Assert-TailorRuntime
}
# END node-check

Write-Info "Installing tailor into $TailorHome"
Confirm-Git
Confirm-NodeRuntime
Assert-TailorRuntime

$app = Join-Path $TailorHome 'app'
$backup = Join-Path $TailorHome 'app.old'
if (-not (Test-Path $app) -and (Test-Path $backup)) { Move-Item $backup $app }
if ((Test-Path $app) -and (((Get-Item $app).Attributes -band [IO.FileAttributes]::ReparsePoint) -or
    (Test-Path (Join-Path $app '.tailor-development')))) { Exit-Tailor 'Working copy detected. Update it with Git.' }

New-Item -ItemType Directory -Path $TailorHome -Force | Out-Null
$staging = Join-Path $TailorHome 'app.new'
if (Test-Path $staging) {
    Remove-Item $staging -Recurse -Force
}

if ($env:TAILOR_SOURCE) {
    Write-Caution "TAILOR_SOURCE is set: installing an UNVERIFIED development copy from $env:TAILOR_SOURCE."
    Invoke-Git @('clone', '--quiet', '--depth', '1', $env:TAILOR_SOURCE, $staging) | Out-Null
    New-Item -ItemType File -Path (Join-Path $staging '.tailor-development') | Out-Null
}
else {
    try {
        $refs = Invoke-TwiceOnFailure { Invoke-Git @('ls-remote', '--tags', '--refs', $TailorRepo, 'v*') }
    }
    catch {
        Exit-Tailor "could not reach $TailorRepo; check your connection or proxy (HTTPS_PROXY)."
    }

    $version = Get-LatestSemVer $refs
    if (-not $version) {
        Exit-Tailor 'no tailor release is published yet.'
    }

    $tag = "v$version"
    try {
        Invoke-TwiceOnFailure { Invoke-Git @('clone', '--quiet', '--depth', '1', '--branch', $tag, $TailorRepo, $staging) } | Out-Null
    }
    catch {
        Exit-Tailor 'download failed; nothing was installed.'
    }

    $head = Invoke-Git @('-C', $staging, 'rev-parse', "refs/tags/$tag")
    if ($refs -cnotcontains "$head`trefs/tags/$tag") { throw "Tag identity mismatch for $tag" }

    if (-not (Test-Path -LiteralPath (Join-Path $staging 'bin/tailor.ps1') -PathType Leaf) -or
        -not (Test-Path -LiteralPath (Join-Path $staging 'core/start.md') -PathType Leaf)) {
        Remove-Item $staging -Recurse -Force
        Exit-Tailor "release $tag is incomplete; nothing was installed."
    }
}

$installedCli = [IO.Path]::Combine($app, 'bin', 'tailor.ps1')
if (Test-Path $app) {
    if (Test-Path $backup) { Remove-Item $backup -Recurse -Force }
    Move-Item $app $backup
    $previousPreflight = $env:TAILOR_PREFLIGHT_DONE
    try {
        Move-Item $staging $app
        $env:TAILOR_PREFLIGHT_DONE = '1'
        & $installedCli install
        if (-not $?) { throw 'install failed' }
        Remove-Item $backup -Recurse -Force -ErrorAction SilentlyContinue
    }
    catch {
        if (Test-Path $app) { Remove-Item $app -Recurse -Force -ErrorAction SilentlyContinue }
        if (Test-Path $backup) { Move-Item $backup $app -ErrorAction SilentlyContinue }
        Exit-Tailor 'upgrade failed; restored the previous installation.'
    }
    finally {
        $env:TAILOR_PREFLIGHT_DONE = $previousPreflight
    }
    return
}

Move-Item $staging $app
$previousPreflight = $env:TAILOR_PREFLIGHT_DONE
try {
    $env:TAILOR_PREFLIGHT_DONE = '1'
    & $installedCli install
    if (-not $?) { Exit-Tailor 'could not finish linking the installation.' }
}
finally {
    $env:TAILOR_PREFLIGHT_DONE = $previousPreflight
}
}

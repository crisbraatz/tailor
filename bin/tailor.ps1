<#
.SYNOPSIS
    tailor command-line interface for Windows (Windows PowerShell 5.1 and PowerShell 7+).
.DESCRIPTION
    Commands: install, update, auto-update, uninstall, version. See README.md.
#>
[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string] $Command = '',

    [Parameter(Position = 1, ValueFromRemainingArguments = $true)]
    [string[]] $Arguments = @()
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$TailorHome = if ($env:TAILOR_HOME) { $env:TAILOR_HOME } else { Join-Path $env:USERPROFILE '.tailor' }
$TailorRepo = if ($env:TAILOR_REPO) { $env:TAILOR_REPO } else { 'https://github.com/crisbraatz/tailor.git' }
$StateFile = Join-Path $TailorHome 'state.json'
$AppDir = Split-Path -Parent $PSScriptRoot

function Write-Info {
    [Diagnostics.CodeAnalysis.SuppressMessageAttribute('PSAvoidUsingWriteHost', '', Justification = 'User-facing CLI messages belong on the host.')]
    param([string] $Message)

    Write-Host $Message
}

function Write-Caution([string] $Message) {
    Write-Warning $Message
}

function Exit-Tailor([string] $Message) {
    [Console]::Error.WriteLine("error: $Message")
    exit 1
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

function Expand-TailorPath([string] $Path) {
    if ($Path -eq '~') {
        return $env:USERPROFILE
    }

    if ($Path.StartsWith('~/')) {
        $parts = @($env:USERPROFILE) + $Path.Substring(2).Split('/')
        return [IO.Path]::Combine([string[]] $parts)
    }

    return $Path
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
        Where-Object { $_ -match '^v?\d+\.\d+\.\d+$' } |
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

function Get-CurrentVersion {
    $ErrorActionPreference = 'Continue'
    $versionFile = Join-Path $AppDir 'VERSION'
    if (Test-Path $versionFile) {
        return (Get-Content $versionFile -Raw).Trim()
    }

    $tag = & git -C $AppDir describe --tags --exact-match 2>$null
    if ($LASTEXITCODE -eq 0 -and $tag) {
        return "$tag".Trim()
    }

    return 'dev'
}

function Get-LatestReleaseTag {
    $refs = Invoke-Git @('ls-remote', '--tags', '--refs', $TailorRepo, 'v*')
    $version = Get-LatestSemVer $refs
    if ($version) {
        return "v$version"
    }

    return ''
}

function Assert-TrustedSigner([string] $SignersFile) {
    $keys = @()
    if (Test-Path $SignersFile) {
        $keys = @(Get-Content $SignersFile | Where-Object { $_ -match '\S' -and $_ -notmatch '^\s*#' })
    }

    if ($keys.Count -eq 0) {
        throw "no trusted signing key found at $SignersFile; refusing to install an unverified release."
    }
}

function Test-SignedTag([string] $RepoDir, [string] $Tag, [string] $SignersFile) {
    $ErrorActionPreference = 'Continue'
    $tagObject = @(& git -C $RepoDir cat-file tag "refs/tags/$Tag" 2>$null)
    if ($LASTEXITCODE -ne 0 -or $tagObject.Count -lt 3 -or $tagObject[2] -cne "tag $Tag") { return $false }
    & git -C $RepoDir -c gpg.format=ssh -c "gpg.ssh.allowedSignersFile=$SignersFile" tag -v $Tag *> $null
    return $LASTEXITCODE -eq 0
}

# ---------------------------------------------------------------- state

function Get-State {
    if (Test-Path $StateFile) {
        return Get-Content $StateFile -Raw | ConvertFrom-Json
    }

    return $null
}

function Get-StateLink {
    $state = Get-State
    if ($state -and $state.PSObject.Properties['links']) {
        return @($state.links)
    }

    return @()
}

function Save-State([string[]] $Targets, [string[]] $Links) {
    $state = [ordered] @{
        schemaVersion = 1
        version = Get-CurrentVersion
        lastCheck = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
        targets = @($Targets)
        links = @($Links)
    }
    $temporary = "$StateFile.tmp"
    $state | ConvertTo-Json -Depth 4 | Set-Content -Path $temporary -Encoding UTF8
    Move-Item -Path $temporary -Destination $StateFile -Force
}

# ---------------------------------------------------------------- linking

function Test-OwnedByTailor([string] $Path) {
    $item = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    if (-not $item) {
        return $false
    }

    if ($item.LinkType) {
        $target = "$($item.Target)"
        return $target.StartsWith($TailorHome, [StringComparison]::OrdinalIgnoreCase) -or
            $target.StartsWith($AppDir, [StringComparison]::OrdinalIgnoreCase)
    }

    $definition = if ($item.PSIsContainer) { Join-Path $Path 'SKILL.md' } else { $Path }
    if (-not (Test-Path $definition)) {
        return $false
    }

    return [bool] (Select-String -Path $definition -Pattern '^name: tailor' -Quiet)
}

function Remove-OwnedItem {
    [CmdletBinding(SupportsShouldProcess)]
    param([string] $Path)

    if (-not $PSCmdlet.ShouldProcess($Path, 'Remove')) {
        return
    }

    $item = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    if (-not $item) {
        return
    }

    if ($item.LinkType) {
        $item.Delete()
    }
    else {
        Remove-Item -LiteralPath $Path -Recurse -Force
    }
}

function New-TailorLink {
    [CmdletBinding(SupportsShouldProcess)]
    param([string] $Source, [string] $Destination, [System.Collections.Generic.List[string]] $Links)

    if (-not $PSCmdlet.ShouldProcess($Destination, "Link to $Source")) {
        return
    }

    if (Test-Path -LiteralPath $Destination) {
        if (-not (Test-OwnedByTailor $Destination)) {
            Write-Caution "skipping ${Destination}: it exists and was not created by tailor."
            return
        }

        Remove-OwnedItem $Destination
    }

    $isDirectory = (Get-Item -LiteralPath $Source).PSIsContainer
    try {
        New-Item -ItemType SymbolicLink -Path $Destination -Target $Source | Out-Null
    }
    catch {
        if ($isDirectory) {
            New-Item -ItemType Junction -Path $Destination -Target $Source | Out-Null
        }
        else {
            Copy-Item -LiteralPath $Source -Destination $Destination
        }
    }

    $Links.Add($Destination)
}

function New-CopilotAgent {
    [CmdletBinding(SupportsShouldProcess)]
    param([string] $Template, [string] $Destination, [string] $Provider, [System.Collections.Generic.List[string]] $Links)

    if (-not $PSCmdlet.ShouldProcess($Destination, 'Generate agent')) {
        return
    }

    if ((Test-Path -LiteralPath $Destination) -and -not (Test-OwnedByTailor $Destination)) {
        Write-Caution "skipping ${Destination}: it exists and was not created by tailor."
        return
    }

    $content = Get-Content $Template
    $tier = ($content | Where-Object { $_ -match '^tier: ' } | Select-Object -First 1) -replace '^tier: ', ''
    $models = Get-Content (Join-Path $AppDir 'models.json') -Raw | ConvertFrom-Json
    $model = $models.providers.$Provider.$tier
    if ($model) {
        $content = $content -replace '^tier: .*', "model: $model"
    }
    else {
        $content = $content | Where-Object { $_ -notmatch '^tier: ' }
    }

    Set-Content -Path $Destination -Value $content -Encoding UTF8
    $Links.Add($Destination)
}

function Get-TargetSkillDirectory($Adapter) {
    return @($Adapter.skillsDirs | Select-Object -First 1 | ForEach-Object { Expand-TailorPath $_ })
}

function Test-TargetDetected($Adapter) {
    foreach ($path in $Adapter.detect) {
        if (Test-Path (Expand-TailorPath $path)) {
            return $true
        }
    }

    return $false
}

function Update-TailorLink {
    [CmdletBinding(SupportsShouldProcess)]
    param()

    $targets = New-Object System.Collections.Generic.List[string]
    $links = New-Object System.Collections.Generic.List[string]
    $commands = Get-ChildItem -Path (Join-Path $AppDir 'commands') -Directory

    foreach ($adapterFile in Get-ChildItem -Path (Join-Path $AppDir 'adapters') -Filter 'adapter.json' -Recurse) {
        $adapter = Get-Content $adapterFile.FullName -Raw | ConvertFrom-Json
        if (-not (Test-TargetDetected $adapter)) {
            continue
        }

        $targets.Add($adapter.id)
        Write-Info "found $($adapter.name)"

        foreach ($skillsDirectory in Get-TargetSkillDirectory $adapter) {
            New-Item -ItemType Directory -Path $skillsDirectory -Force | Out-Null
            foreach ($command in $commands) {
                $destination = Join-Path $skillsDirectory $command.Name
                if ($links.Contains($destination)) {
                    continue
                }

                New-TailorLink $command.FullName $destination $links
            }
        }

        if (-not $adapter.agentsDir) {
            continue
        }

        $agentsDirectory = Expand-TailorPath $adapter.agentsDir
        New-Item -ItemType Directory -Path $agentsDirectory -Force | Out-Null
        if ($adapter.id -eq 'claude-code') {
            foreach ($template in Get-ChildItem ([IO.Path]::Combine($AppDir, 'templates', 'agents', 'claude-code')) -Filter '*.md') {
                New-TailorLink $template.FullName (Join-Path $agentsDirectory $template.Name) $links
            }
        }
        elseif ($adapter.id -like 'copilot-*') {
            foreach ($template in Get-ChildItem ([IO.Path]::Combine($AppDir, 'templates', 'agents', 'copilot')) -Filter '*.agent.md') {
                $destination = Join-Path $agentsDirectory $template.Name
                if (-not $links.Contains($destination)) {
                    New-CopilotAgent $template.FullName $destination $adapter.id $links
                }
            }
        }
    }

    foreach ($old in Get-StateLink) {
        if (-not $links.Contains($old) -and (Test-OwnedByTailor $old)) {
            Remove-OwnedItem $old
            Write-Info "removed $old"
        }
    }

    if ($targets.Count -eq 0) {
        Write-Caution "no supported AI tool found. Install one and run 'tailor update' to link it."
    }

    Save-State $targets.ToArray() $links.ToArray()
}

# ---------------------------------------------------------------- PATH

function Add-TailorToPath {
    $binDirectory = Join-Path $TailorHome 'bin'
    New-Item -ItemType Directory -Path $binDirectory -Force | Out-Null
    $script = [IO.Path]::Combine($TailorHome, 'app', 'bin', 'tailor.ps1')
    $wrapper = "@echo off`r`npowershell -NoProfile -ExecutionPolicy Bypass -File `"$script`" %*`r`n"
    [IO.File]::WriteAllText((Join-Path $binDirectory 'tailor.cmd'), $wrapper)

    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $entries = @($userPath -split ';' | Where-Object { $_ })
    if ($entries -notcontains $binDirectory) {
        [Environment]::SetEnvironmentVariable('Path', (($entries + $binDirectory) -join ';'), 'User')
        Write-Info "added $binDirectory to your user PATH"
    }
}

function Remove-TailorFromPath {
    [CmdletBinding(SupportsShouldProcess)]
    param()

    $binDirectory = Join-Path $TailorHome 'bin'
    if (-not $PSCmdlet.ShouldProcess($binDirectory, 'Remove from user PATH')) {
        return
    }

    $userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    $entries = @($userPath -split ';' | Where-Object { $_ -and $_ -ne $binDirectory })
    [Environment]::SetEnvironmentVariable('Path', ($entries -join ';'), 'User')
    Write-Info "removed $binDirectory from your user PATH"
}

# ---------------------------------------------------------------- commands

function Test-GitRequirement {
    # TAILOR_SKIP_GIT_CHECK is for the test suite only.
    if ($env:TAILOR_SKIP_GIT_CHECK -ne '1') {
        Confirm-Git
    }
}

function Invoke-Install {
    Test-GitRequirement
    New-Item -ItemType Directory -Path $TailorHome -Force | Out-Null
    Add-TailorToPath
    Update-TailorLink
    Write-Info "tailor $(Get-CurrentVersion) is installed. Open a new terminal, start your AI tool and run the tailor command."
}

function Invoke-Update([switch] $Automatic) {
    $lock = Join-Path $TailorHome 'update.lock'
    try {
        $lockFile = [IO.File]::Open($lock, [IO.FileMode]::CreateNew)
        $lockFile.Dispose()
    }
    catch [IO.IOException] {
        if ($Automatic) { return }
        throw 'another update is running or the update lock could not be created.'
    }

    try {
        $current = Join-Path $TailorHome 'app'
        $installed = Get-CurrentVersion
        if ($Automatic) {
            if ($env:TAILOR_SOURCE -or -not (Test-Path (Join-Path $TailorHome 'auto-update') -PathType Leaf)) { return }
            if ($AppDir -ne $current -or $installed -notmatch '^v\d+\.\d+\.\d+$') { return }
            if ((Get-Item -LiteralPath $current).Attributes -band [IO.FileAttributes]::ReparsePoint) { return }

            $stamp = Join-Path $TailorHome 'auto-update.last'
            $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
            $last = 0L
            if ((Test-Path $stamp) -and [long]::TryParse([IO.File]::ReadAllText($stamp), [ref] $last) -and
                $last -ge 0 -and $last -le $now -and ($now - $last) -lt 86400) {
                return
            }
            [IO.File]::WriteAllText($stamp, [string] $now)
            $env:GIT_TERMINAL_PROMPT = '0'
            $env:GIT_HTTP_LOW_SPEED_LIMIT = '1'
            $env:GIT_HTTP_LOW_SPEED_TIME = '8'
        }
        else {
            Test-GitRequirement
        }

        $staging = Join-Path $TailorHome 'app.new'
        $old = Join-Path $TailorHome 'app.old'
        if ($env:TAILOR_SOURCE) {
            if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
            Write-Caution "TAILOR_SOURCE is set: installing an UNVERIFIED development copy from $env:TAILOR_SOURCE."
            Invoke-Git @('clone', '--quiet', '--depth', '1', $env:TAILOR_SOURCE, $staging) | Out-Null
        }
        else {
            try {
                $tag = if ($Automatic) { Get-LatestReleaseTag } else { Invoke-TwiceOnFailure { Get-LatestReleaseTag } }
            }
            catch {
                if ($Automatic) { return }
                throw "could not reach $TailorRepo; check your connection or proxy (HTTPS_PROXY)."
            }
            if ($Automatic -and (-not $tag -or (Test-VersionAtLeast $installed $tag))) { return }
            if (-not $tag) { throw 'no tailor release is published yet.' }
            if ($tag -eq $installed) {
                Write-Info "tailor $tag is already the latest version."
                Update-TailorLink
                return
            }
            $signers = [IO.Path]::Combine($AppDir, 'trust', 'allowed_signers')
            Assert-TrustedSigner $signers
            try {
                Invoke-TwiceOnFailure {
                    if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
                    Invoke-Git @('clone', '--quiet', '--no-checkout', '--depth', '1', '--branch', $tag, $TailorRepo, $staging)
                } | Out-Null
            }
            catch {
                throw 'download failed; the current version keeps working.'
            }
            if (-not (Test-SignedTag $staging $tag $signers)) {
                Remove-Item $staging -Recurse -Force
                throw "release $tag is not signed by a trusted key; the current version keeps working."
            }
            Invoke-Git @('-C', $staging, '-c', 'advice.detachedHead=false', 'checkout', '--quiet', $tag) | Out-Null
        }

        if (Test-Path $old) { throw "an update backup already exists at $old; resolve it before updating." }
        if (Test-Path $current) { Move-Item $current $old }
        $newScript = [IO.Path]::Combine($current, 'bin', 'tailor.ps1')
        $shell = (Get-Process -Id $PID).Path
        try {
            Move-Item $staging $current
            & $shell -NoProfile -ExecutionPolicy Bypass -File $newScript relink
            if ($LASTEXITCODE -ne 0) { throw 'relink failed' }
        }
        catch {
            if (Test-Path $current) { Move-Item $current $staging }
            if (Test-Path $old) {
                Move-Item $old $current
                & $shell -NoProfile -ExecutionPolicy Bypass -File $newScript relink
                if ($LASTEXITCODE -ne 0) { throw 'the previous version was restored, but its links could not be refreshed.' }
                throw 'update failed; restored the previous version.'
            }
            throw
        }
        if (Test-Path $old) { Remove-Item $old -Recurse -Force }
        Write-Info "tailor updated to $(& $newScript version --short)."
        if ($Automatic) { Write-Output 'TAILOR_UPDATE_APPLIED' }
    }
    finally {
        Remove-Item -LiteralPath $lock -Force
    }
}

function Invoke-AutomaticUpdate([string] $Mode) {
    $flag = Join-Path $TailorHome 'auto-update'
    switch ($Mode) {
        'on' {
            New-Item -ItemType Directory -Path $TailorHome -Force | Out-Null
            New-Item -ItemType File -Path $flag -Force | Out-Null
            Write-Info 'Automatic updates enabled.'
        }
        'off' {
            if (Test-Path $flag) { Remove-Item -LiteralPath $flag }
            Write-Info 'Automatic updates disabled.'
        }
        'check' {
            if ((Test-Path $flag -PathType Leaf) -and -not (Test-Path '.tailor/session/lock.json')) {
                try { Invoke-Update -Automatic }
                catch { Write-Caution "automatic update did not complete: $($_.Exception.Message)" }
            }
        }
        { $_ -in @('', 'status') } {
            $state = if (Test-Path $flag -PathType Leaf) { 'enabled' } else { 'disabled' }
            Write-Info "Automatic updates are $state."
        }
        default { Exit-Tailor 'usage: tailor auto-update [on|off|status|check]' }
    }
}

function Invoke-Uninstall {
    if (-not $TailorHome -or $TailorHome -eq $env:USERPROFILE) {
        Exit-Tailor "refusing to remove $TailorHome"
    }

    Write-Info "This removes tailor from this computer: $TailorHome, its links in your AI tools and its PATH entry."
    Write-Info 'Your projects are not touched.'
    if (-not (Confirm-Action 'Uninstall tailor?')) {
        Exit-Tailor 'nothing was removed.'
    }

    foreach ($path in Get-StateLink) {
        if (Test-OwnedByTailor $path) {
            Remove-OwnedItem $path
            Write-Info "removed $path"
        }
    }

    Remove-TailorFromPath
    Remove-Item $TailorHome -Recurse -Force
    Write-Info 'tailor was uninstalled.'
}

function Invoke-Version([string[]] $Options) {
    $version = Get-CurrentVersion
    if ($Options -contains '--short') {
        Write-Output $version
        return
    }

    if ($Options -contains '--report') {
        $state = Get-State
        $targets = if ($state) { $state.targets -join ' ' } else { '' }
        Write-Info "tailor $version"
        Write-Info "os: $([Environment]::OSVersion.VersionString)"
        Write-Info "powershell: $($PSVersionTable.PSVersion)"
        Write-Info "git: $(Get-GitInstalledVersion)"
        Write-Info "home: $TailorHome"
        Write-Info "targets: $targets"
        Write-Info 'Copy this report into an issue if you need help. tailor never sends it anywhere.'
        return
    }

    Write-Info "tailor $version"
    try {
        $latest = Get-LatestReleaseTag
        if ($latest -and $latest -ne $version) {
            Write-Info "A newer version is available: $latest. Run 'tailor update'."
        }
    }
    catch {
        Write-Verbose 'could not check for a newer version'
    }
}

function Show-Usage {
    Write-Info @'
Usage: tailor <command>

Commands:
  install     Link tailor into every supported AI tool found on this computer.
  update      Update to the latest signed release and refresh the links.
  auto-update [on|off|status]  Manage automatic signed updates.
  uninstall   Remove tailor from this computer (projects are never touched).
  version     Show the installed version (--report prints details for bug reports).

The AI commands (tailor, tailor-new-project, ...) run inside your AI tool, not here.
'@
}

switch ($Command) {
    'install' { Invoke-Install }
    'update' {
        try { Invoke-Update }
        catch { Exit-Tailor $_.Exception.Message }
    }
    'auto-update' { Invoke-AutomaticUpdate ($Arguments -join ' ') }
    'uninstall' { Invoke-Uninstall }
    { $_ -in @('version', '--version', '-v') } { Invoke-Version $Arguments }
    'relink' { Update-TailorLink }
    { $_ -in @('help', '--help', '-h', '') } { Show-Usage }
    default {
        Show-Usage
        exit 2
    }
}

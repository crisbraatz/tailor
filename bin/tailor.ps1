<#
.SYNOPSIS
    tailor command-line interface for Windows (Windows PowerShell 5.1 and PowerShell 7+).
.DESCRIPTION
    Commands: install, update, uninstall, version. See README.md.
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
        Exit-Tailor "no trusted signing key found at $SignersFile; refusing to install an unverified release."
    }
}

function Test-SignedTag([string] $RepoDir, [string] $Tag, [string] $SignersFile) {
    $ErrorActionPreference = 'Continue'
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

function Invoke-Update {
    Test-GitRequirement
    $staging = Join-Path $TailorHome 'app.new'
    if (Test-Path $staging) {
        Remove-Item $staging -Recurse -Force
    }

    if ($env:TAILOR_SOURCE) {
        Write-Caution "TAILOR_SOURCE is set: installing an UNVERIFIED development copy from $env:TAILOR_SOURCE."
        Invoke-Git @('clone', '--quiet', '--depth', '1', $env:TAILOR_SOURCE, $staging) | Out-Null
    }
    else {
        try {
            $tag = Invoke-TwiceOnFailure { Get-LatestReleaseTag }
        }
        catch {
            Exit-Tailor "could not reach $TailorRepo; check your connection or proxy (HTTPS_PROXY)."
        }

        if (-not $tag) {
            Exit-Tailor 'no tailor release is published yet.'
        }

        if ($tag -eq (Get-CurrentVersion)) {
            Write-Info "tailor $tag is already the latest version."
            Update-TailorLink
            return
        }

        Assert-TrustedSigner ([IO.Path]::Combine($AppDir, 'trust', 'allowed_signers'))
        try {
            Invoke-TwiceOnFailure { Invoke-Git @('clone', '--quiet', '--depth', '1', '--branch', $tag, $TailorRepo, $staging) } | Out-Null
        }
        catch {
            Exit-Tailor 'download failed; the current version keeps working.'
        }

        if (-not (Test-SignedTag $staging $tag ([IO.Path]::Combine($AppDir, 'trust', 'allowed_signers')))) {
            Remove-Item $staging -Recurse -Force
            Exit-Tailor "release $tag is not signed by a trusted key; the current version keeps working."
        }
    }

    $current = Join-Path $TailorHome 'app'
    $old = Join-Path $TailorHome 'app.old'
    if (Test-Path $old) {
        Remove-Item $old -Recurse -Force
    }

    if (Test-Path $current) {
        Move-Item $current $old
    }

    Move-Item $staging $current
    if (Test-Path $old) {
        Remove-Item $old -Recurse -Force
    }

    $newScript = [IO.Path]::Combine($current, 'bin', 'tailor.ps1')
    & $newScript relink
    Write-Info "tailor updated to $(& $newScript version --short)."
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
  uninstall   Remove tailor from this computer (projects are never touched).
  version     Show the installed version (--report prints details for bug reports).

The AI commands (tailor, tailor-new-project, ...) run inside your AI tool, not here.
'@
}

switch ($Command) {
    'install' { Invoke-Install }
    'update' { Invoke-Update }
    'uninstall' { Invoke-Uninstall }
    { $_ -in @('version', '--version', '-v') } { Invoke-Version $Arguments }
    'relink' { Update-TailorLink }
    { $_ -in @('help', '--help', '-h', '') } { Show-Usage }
    default {
        Show-Usage
        exit 2
    }
}

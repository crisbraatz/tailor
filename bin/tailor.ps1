<#
.SYNOPSIS
    tailor command-line interface for Windows (Windows PowerShell 5.1 and PowerShell 7+).
.DESCRIPTION
    Commands: install, uninstall, version. See README.md.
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
$TailorHome = [IO.Path]::GetFullPath($TailorHome)
$TailorRepo = if ($env:TAILOR_REPO) { $env:TAILOR_REPO } else { 'https://github.com/crisbraatz/tailor.git' }
$StateFile = Join-Path $TailorHome 'state.json'
$McpStateFile = Join-Path $TailorHome 'mcp-state.json'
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

function Get-CurrentVersion([string] $Directory = $AppDir) {
    $ErrorActionPreference = 'Continue'
    $versionFile = Join-Path $Directory 'VERSION'
    if (Test-Path $versionFile) {
        return (Get-Content $versionFile -Raw).Trim()
    }

    $tag = & git -C $Directory describe --tags --exact-match 2>$null
    if ($LASTEXITCODE -eq 0 -and $tag) {
        return "$tag".Trim()
    }

    return 'dev'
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
    if (-not (Test-Path -LiteralPath $definition -PathType Leaf)) {
        return $false
    }

    if (Select-String -Path $definition -Pattern '<!-- tailor-managed' -Quiet) {
        return $true
    }

    if (-not $item.PSIsContainer -and $Path -like '*.agent.md') {
        $isLegacyName = Select-String -Path $definition -Pattern '^name: tailor-' -Quiet
        $isLegacyBody = Select-String -Path $definition -Pattern '^You are (the high-tier planner and reviewer|a medium-tier worker|a low-tier scout) of Tailor\.$' -Quiet
        return [bool] ($isLegacyName -and $isLegacyBody)
    }

    return $false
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

function New-ClaudeSkill {
    [CmdletBinding(SupportsShouldProcess)]
    param([string] $Source, [string] $Destination, [System.Collections.Generic.List[string]] $Links)

    if (-not $PSCmdlet.ShouldProcess($Destination, 'Generate Claude Code skill')) {
        return
    }

    $name = Split-Path -Leaf $Source
    if ($name -eq 'tailor' -or $name -eq 'tailor-save-mode') {
        New-TailorLink $Source $Destination $Links
        return
    }

    $models = Get-Content (Join-Path $AppDir 'models.json') -Raw | ConvertFrom-Json
    $planModel = $models.providers.'claude-code'.plan
    if (-not $planModel) {
        New-TailorLink $Source $Destination $Links
        return
    }

    if (Test-Path -LiteralPath $Destination) {
        if (-not (Test-OwnedByTailor $Destination)) {
            Write-Caution "skipping ${Destination}: it exists and was not created by tailor."
            return
        }

        Remove-OwnedItem $Destination
    }

    New-Item -ItemType Directory -Path $Destination -Force | Out-Null
    $lines = Get-Content (Join-Path $Source 'SKILL.md')
    $output = New-Object System.Collections.Generic.List[string]
    $inFrontmatter = $false
    for ($index = 0; $index -lt $lines.Count; $index++) {
        $line = $lines[$index]
        if ($index -eq 0 -and $line -eq '---') {
            $inFrontmatter = $true
            $output.Add($line)
        }
        elseif ($inFrontmatter -and $line -eq '---') {
            $output.Add("model: $planModel")
            $inFrontmatter = $false
            $output.Add($line)
        }
        else {
            $output.Add($line)
        }
    }
    $output.Add('')
    $output.Add('<!-- tailor-managed: remove this line to keep custom edits -->')
    Set-Content -Path (Join-Path $Destination 'SKILL.md') -Value $output -Encoding UTF8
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

    if (Test-Path -LiteralPath $Destination) {
        Remove-OwnedItem $Destination
    }

    $content = @(Get-Content $Template)
    $tier = ($content | Where-Object { $_ -match '^tier: ' } | Select-Object -First 1) -replace '^tier: ', ''
    $models = Get-Content (Join-Path $AppDir 'models.json') -Raw | ConvertFrom-Json
    $providerConfig = $models.providers.$Provider
    $model = if ($providerConfig) { $providerConfig.$tier } else { $null }
    $effort = if ($providerConfig) { $providerConfig.effort } else { $null }
    $output = New-Object System.Collections.Generic.List[string]
    foreach ($line in $content) {
        if ($line -match '^tier: ') {
            if ($model) {
                $output.Add("model: $model")
                if ($effort) {
                    $output.Add("reasoningEffort: $effort")
                }
            }
        }
        else {
            $output.Add($line)
        }
    }
    $output.Add('')
    $output.Add('<!-- tailor-managed: remove this line to keep custom edits -->')

    Set-Content -Path $Destination -Value $output -Encoding UTF8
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

                if ($adapter.id -eq 'claude-code') {
                    New-ClaudeSkill $command.FullName $destination $links
                }
                else {
                    New-TailorLink $command.FullName $destination $links
                }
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
            $legacyScout = Join-Path $agentsDirectory 'tailor-scout.md'
            if ((Test-Path -LiteralPath $legacyScout) -and (Test-OwnedByTailor $legacyScout)) {
                Remove-OwnedItem $legacyScout
                Write-Info "removed $legacyScout"
            }
        }
        elseif ($adapter.id -like 'copilot-*') {
            foreach ($template in Get-ChildItem ([IO.Path]::Combine($AppDir, 'templates', 'agents', 'copilot')) -Filter '*.agent.md') {
                $destination = Join-Path $agentsDirectory $template.Name
                if (-not $links.Contains($destination)) {
                    New-CopilotAgent $template.FullName $destination $adapter.id $links
                }
            }
            $legacyScout = Join-Path $agentsDirectory 'tailor-scout.agent.md'
            if ((Test-Path -LiteralPath $legacyScout) -and (Test-OwnedByTailor $legacyScout)) {
                Remove-OwnedItem $legacyScout
                Write-Info "removed $legacyScout"
            }
        }
        elseif ($adapter.id -eq 'opencode' -or $adapter.id -eq 'cursor') {
            foreach ($template in Get-ChildItem ([IO.Path]::Combine($AppDir, 'templates', 'agents', $adapter.id)) -Filter '*.md') {
                New-TailorLink $template.FullName (Join-Path $agentsDirectory $template.Name) $links
            }
        }
    }

    $universalSkillsDirectory = Expand-TailorPath '~/.agents/skills'
    New-Item -ItemType Directory -Path $universalSkillsDirectory -Force | Out-Null
    foreach ($command in $commands) {
        $destination = Join-Path $universalSkillsDirectory $command.Name
        if ($links.Contains($destination)) {
            continue
        }
        New-TailorLink $command.FullName $destination $links
    }

    foreach ($old in Get-StateLink) {
        if (-not $links.Contains($old) -and (Test-OwnedByTailor $old)) {
            Remove-OwnedItem $old
            Write-Info "removed $old"
        }
    }

    if ($targets.Count -eq 0) {
        Write-Caution "no supported AI tool found; linked universal skills into $universalSkillsDirectory for AGENTS.md-compatible tools. Install a supported AI tool and run 'tailor install' to link tool-specific folders."
    }

    Save-State $targets.ToArray() $links.ToArray()
}

# ---------------------------------------------------------------- PATH

function Add-TailorToPath {
    $binDirectory = Join-Path $TailorHome 'bin'
    New-Item -ItemType Directory -Path $binDirectory -Force | Out-Null
    $script = [IO.Path]::Combine($TailorHome, 'app', 'bin', 'tailor.ps1')
    $backup = [IO.Path]::Combine($TailorHome, 'app.old', 'bin', 'tailor.ps1')
    $wrapper = @"
@echo off
setlocal
set "TAILOR_ENTRY=$script"
if not exist "%TAILOR_ENTRY%" set "TAILOR_ENTRY=$backup"
powershell -NoProfile -ExecutionPolicy Bypass -File "%TAILOR_ENTRY%" %*
"@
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

# ---------------------------------------------------------------- optional MCP

function Get-McpRegistry {
    $path = Join-Path $AppDir 'mcp.json'
    if (-not (Test-Path -LiteralPath $path)) { return $null }
    return Get-Content -LiteralPath $path -Raw | ConvertFrom-Json
}

function Get-McpState {
    if (-not (Test-Path -LiteralPath $McpStateFile)) {
        return [pscustomobject] @{
            schemaVersion = 1
            prompted = $false
            enabled = @()
            managed = @()
        }
    }
    $raw = Get-Content -LiteralPath $McpStateFile -Raw | ConvertFrom-Json
    return [pscustomobject] @{
        schemaVersion = 1
        prompted = [bool] $raw.prompted
        enabled = @($raw.enabled | Where-Object { $_ })
        managed = @($raw.managed | Where-Object { $_ })
    }
}

function Save-McpState([bool] $Prompted, [string[]] $Enabled, [string[]] $Managed) {
    New-Item -ItemType Directory -Path $TailorHome -Force | Out-Null
    $payload = [ordered] @{
        schemaVersion = 1
        prompted = $Prompted
        enabled = @($Enabled | Where-Object { $_ } | Sort-Object -Unique)
        managed = @($Managed | Where-Object { $_ } | Sort-Object -Unique)
    }
    $tmp = "$McpStateFile.tmp"
    $payload | ConvertTo-Json -Depth 4 | Set-Content -Path $tmp -Encoding UTF8
    Move-Item -Path $tmp -Destination $McpStateFile -Force
}

function Confirm-NodeRuntime([int] $MinMajor = 22) {
    if ($env:TAILOR_SKIP_NODE_CHECK -eq '1') { return }
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    $npxCmd = Get-Command npx -ErrorAction SilentlyContinue
    if ($nodeCmd -and $npxCmd) {
        $verText = (& node -v 2>$null | Out-String).Trim().TrimStart('v')
        $major = 0
        if ($verText -match '^([0-9]+)' -and [int]::TryParse($Matches[1], [ref] $major) -and $major -ge $MinMajor) {
            return
        }
        Write-Info "Node.js $verText is installed, but this optional MCP requires Node.js LTS ($MinMajor+)."
    }
    else {
        Write-Info "Node.js LTS ($MinMajor+) with npx is required for this optional MCP and is not installed."
    }

    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
        Exit-Tailor "winget is not available; install Node.js LTS ($MinMajor+) manually and run again."
    }

    $installCmd = 'winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements'
    Write-Info "tailor would run: $installCmd"
    if (-not (Confirm-Action 'Install or update Node.js LTS now?')) {
        Exit-Tailor 'Node.js LTS was not installed; MCP configuration was not changed.'
    }
    & winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -ne 0) {
        Exit-Tailor 'Node.js installation failed.'
    }
    if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npx -ErrorAction SilentlyContinue)) {
        Exit-Tailor 'node/npx is still not available; open a new terminal and run again.'
    }
}

function Invoke-McpJsonEntry([string] $Action, [string] $ConfigPath, [string] $Format, [string] $Server, [string] $CmdVal, [string[]] $ArgsVal, [bool] $IsManaged) {
    $data = [pscustomobject] @{}
    if (Test-Path -LiteralPath $ConfigPath) {
        $raw = (Get-Content -LiteralPath $ConfigPath -Raw)
        if ($raw -and $raw.Trim().Length -gt 0) {
            $data = $raw | ConvertFrom-Json
        }
    }

    if ($Action -eq 'add') {
        if ($Format -eq 'json-opencode') {
            if (-not ($data.PSObject.Properties.Name -contains 'mcp') -or -not $data.mcp) {
                $data | Add-Member -NotePropertyName 'mcp' -NotePropertyValue ([pscustomobject] @{}) -Force
            }
            if (-not ($data.mcp.PSObject.Properties.Name -contains 'servers') -or -not $data.mcp.servers) {
                $data.mcp | Add-Member -NotePropertyName 'servers' -NotePropertyValue ([pscustomobject] @{}) -Force
            }
            $container = $data.mcp.servers
        }
        else {
            if (-not ($data.PSObject.Properties.Name -contains 'mcpServers') -or -not $data.mcpServers) {
                $data | Add-Member -NotePropertyName 'mcpServers' -NotePropertyValue ([pscustomobject] @{}) -Force
            }
            $container = $data.mcpServers
        }

        if (($container.PSObject.Properties.Name -contains $Server) -and -not $IsManaged) {
            return 2
        }

        if ($Format -eq 'json-opencode') {
            $entry = [ordered] @{ type = 'local'; command = @($CmdVal) + @($ArgsVal) }
        }
        elseif ($Format -eq 'json-mcpServers-stdio') {
            $entry = [ordered] @{ type = 'stdio'; command = $CmdVal; args = @($ArgsVal) }
        }
        else {
            $entry = [ordered] @{ command = $CmdVal; args = @($ArgsVal) }
        }
        $container | Add-Member -NotePropertyName $Server -NotePropertyValue ([pscustomobject] $entry) -Force

        $parent = Split-Path -Parent $ConfigPath
        if ($parent) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
        $tmp = "$ConfigPath.tailor.tmp"
        $data | ConvertTo-Json -Depth 10 | Set-Content -Path $tmp -Encoding UTF8
        Move-Item -Path $tmp -Destination $ConfigPath -Force
        return 0
    }
    elseif ($Action -eq 'remove') {
        if (-not (Test-Path -LiteralPath $ConfigPath)) { return 0 }
        $container = $null
        if ($Format -eq 'json-opencode') {
            if (($data.PSObject.Properties.Name -contains 'mcp') -and $data.mcp -and ($data.mcp.PSObject.Properties.Name -contains 'servers')) {
                $container = $data.mcp.servers
            }
        }
        elseif ($data.PSObject.Properties.Name -contains 'mcpServers') {
            $container = $data.mcpServers
        }
        if (-not $container -or -not ($container.PSObject.Properties.Name -contains $Server)) { return 0 }
        $container.PSObject.Properties.Remove($Server)
        $tmp = "$ConfigPath.tailor.tmp"
        $data | ConvertTo-Json -Depth 10 | Set-Content -Path $tmp -Encoding UTF8
        Move-Item -Path $tmp -Destination $ConfigPath -Force
        return 0
    }
    return 0
}

function Invoke-McpTomlEntry([string] $Action, [string] $ConfigPath, [string] $Server, [string] $CmdVal, [string[]] $ArgsVal) {
    $beginMark = "# >>> tailor mcp $Server >>>"
    $endMark = "# <<< tailor mcp $Server <<<"

    if ($Action -eq 'remove') {
        if (-not (Test-Path -LiteralPath $ConfigPath)) { return 0 }
        $lines = @(Get-Content -LiteralPath $ConfigPath)
        if ($lines -notcontains $beginMark) { return 0 }
        $kept = New-Object System.Collections.Generic.List[string]
        $skip = $false
        foreach ($line in $lines) {
            if ($line -eq $beginMark) { $skip = $true; continue }
            if ($line -eq $endMark) { $skip = $false; continue }
            if (-not $skip) { $kept.Add($line) }
        }
        $tmp = "$ConfigPath.tailor.tmp"
        Set-Content -Path $tmp -Value $kept -Encoding UTF8
        Move-Item -Path $tmp -Destination $ConfigPath -Force
        return 0
    }

    $parent = Split-Path -Parent $ConfigPath
    if ($parent) { New-Item -ItemType Directory -Path $parent -Force | Out-Null }
    $kept = New-Object System.Collections.Generic.List[string]
    if (Test-Path -LiteralPath $ConfigPath) {
        $lines = @(Get-Content -LiteralPath $ConfigPath)
        $hasHeader = ($lines | Where-Object { $_ -match ("^\[mcp_servers\.(" + [regex]::Escape($Server) + '|"' + [regex]::Escape($Server) + '")\]') }).Count -gt 0
        if ($hasHeader -and ($lines -notcontains $beginMark)) {
            return 2
        }
        $skip = $false
        foreach ($line in $lines) {
            if ($line -eq $beginMark) { $skip = $true; continue }
            if ($line -eq $endMark) { $skip = $false; continue }
            if (-not $skip) { $kept.Add($line) }
        }
    }
    $argsQuoted = (@($ArgsVal) | ForEach-Object { '"' + ($_ -replace '\\', '\\' -replace '"', '\"') + '"' }) -join ', '
    $kept.Add($beginMark)
    $kept.Add("[mcp_servers.$Server]")
    $kept.Add("command = `"$CmdVal`"")
    $kept.Add("args = [$argsQuoted]")
    $kept.Add($endMark)
    $tmp = "$ConfigPath.tailor.tmp"
    Set-Content -Path $tmp -Value $kept -Encoding UTF8
    Move-Item -Path $tmp -Destination $ConfigPath -Force
    return 0
}

function Invoke-McpEntry([string] $Action, [string] $ConfigPath, [string] $Format, [string] $Server, [string] $CmdVal, [string[]] $ArgsVal, [bool] $IsManaged) {
    switch ($Format) {
        { $_ -in @('json-mcpServers', 'json-mcpServers-stdio', 'json-opencode') } {
            return Invoke-McpJsonEntry $Action $ConfigPath $Format $Server $CmdVal $ArgsVal $IsManaged
        }
        'toml-mcp_servers' {
            return Invoke-McpTomlEntry $Action $ConfigPath $Server $CmdVal $ArgsVal
        }
        default {
            Write-Caution "unsupported MCP config format '$Format' for $ConfigPath; skipping."
            return 3
        }
    }
}

function Sync-EnabledMcp {
    $registry = Get-McpRegistry
    if (-not $registry) { return }
    $mcpState = Get-McpState
    $enabled = @($mcpState.enabled)
    $oldManaged = @($mcpState.managed)
    $newManaged = New-Object System.Collections.Generic.List[string]
    $seenPaths = New-Object System.Collections.Generic.HashSet[string]

    foreach ($server in $enabled) {
        if (-not ($registry.servers.PSObject.Properties.Name -contains $server)) { continue }
        $spec = $registry.servers.$server
        foreach ($adapterFile in Get-ChildItem -Path (Join-Path $AppDir 'adapters') -Filter 'adapter.json' -Recurse) {
            $adapter = Get-Content -LiteralPath $adapterFile.FullName -Raw | ConvertFrom-Json
            if (-not (Test-TargetDetected $adapter)) { continue }
            if (-not ($adapter.PSObject.Properties.Name -contains 'mcpConfig') -or -not $adapter.mcpConfig) { continue }
            if (-not ($adapter.PSObject.Properties.Name -contains 'mcpFormat') -or -not $adapter.mcpFormat) { continue }

            $cfgPath = Expand-TailorPath $adapter.mcpConfig
            $dedupKey = "$server|$cfgPath"
            if (-not $seenPaths.Add($dedupKey)) { continue }

            $entryKey = "$server|$($adapter.mcpFormat)|$cfgPath"
            $isManaged = $oldManaged -contains $entryKey
            $rc = Invoke-McpEntry 'add' $cfgPath $adapter.mcpFormat $server $spec.command @($spec.args) $isManaged
            if ($rc -eq 0) {
                $newManaged.Add($entryKey)
                Write-Info "configured optional MCP '$server' for $($adapter.name) ($cfgPath)"
            }
            elseif ($rc -eq 2) {
                Write-Caution "skipping MCP '$server' in ${cfgPath}: an existing user-managed entry is already present."
            }
        }
    }

    foreach ($oldEntry in $oldManaged) {
        if ($newManaged.Contains($oldEntry)) { continue }
        $parts = $oldEntry -split '\|', 3
        if ($parts.Count -eq 3) {
            Invoke-McpEntry 'remove' $parts[2] $parts[1] $parts[0] '' @() $true | Out-Null
            Write-Info "removed Tailor-managed MCP '$($parts[0])' from $($parts[2])"
        }
    }

    if ($enabled.Count -gt 0 -or $newManaged.Count -gt 0 -or $mcpState.prompted) {
        Save-McpState $mcpState.prompted $enabled $newManaged.ToArray()
    }
}

function Invoke-McpRemoveAllManaged {
    if (-not (Test-Path -LiteralPath $McpStateFile)) { return }
    $mcpState = Get-McpState
    foreach ($oldEntry in $mcpState.managed) {
        $parts = $oldEntry -split '\|', 3
        if ($parts.Count -eq 3) {
            Invoke-McpEntry 'remove' $parts[2] $parts[1] $parts[0] '' @() $true | Out-Null
            Write-Info "removed Tailor-managed MCP '$($parts[0])' from $($parts[2])"
        }
    }
}

function Invoke-OptionalMcpPrompt {
    $mcpState = Get-McpState
    if ($mcpState.prompted) { return }
    if ($env:TAILOR_ASSUME_YES -eq '1' -or $env:TAILOR_ASSUME_NO -eq '1') { return }
    if (-not [Environment]::UserInteractive -or [Console]::IsInputRedirected -or [Console]::IsOutputRedirected) { return }

    Write-Info ''
    Write-Info 'Optional MCP integration: Chrome DevTools lets your AI inspect live web pages (requires Node.js LTS).'
    if (Confirm-Action 'Enable optional Chrome DevTools MCP now?') {
        Save-McpState $true $mcpState.enabled $mcpState.managed
        Invoke-McpCommand @('enable', 'chrome-devtools')
    }
    else {
        Save-McpState $true $mcpState.enabled $mcpState.managed
        Write-Info 'Skipped optional MCPs. You can enable them anytime with: tailor mcp enable chrome-devtools'
    }
}

function Invoke-McpCommand([string[]] $Options) {
    $sub = if ($Options -and $Options.Count -gt 0) { $Options[0] } else { 'list' }
    $registry = Get-McpRegistry
    if (-not $registry) { Exit-Tailor 'mcp.json registry not found.' }
    $mcpState = Get-McpState

    switch ($sub) {
        'list' {
            foreach ($prop in $registry.servers.PSObject.Properties) {
                $srv = $prop.Name
                $spec = $prop.Value
                $tag = if ($mcpState.enabled -contains $srv) { 'enabled' } else { 'disabled' }
                Write-Info ("  {0,-18} [{1,-8}] v{2} -- {3}" -f $srv, $tag, $spec.version, $spec.description)
            }
        }
        'enable' {
            $server = if ($Options.Count -ge 2) { $Options[1] } else { '' }
            if (-not $server) { Exit-Tailor 'usage: tailor mcp enable <server>' }
            if (-not ($registry.servers.PSObject.Properties.Name -contains $server)) {
                Exit-Tailor "unknown MCP server '$server'. Run 'tailor mcp list' to see available servers."
            }
            $spec = $registry.servers.$server
            if ($spec.runtime -eq 'node') {
                $minMajor = if ($spec.minNodeMajor) { [int] $spec.minNodeMajor } else { 22 }
                Confirm-NodeRuntime $minMajor
            }
            $newEnabled = @($mcpState.enabled) + @($server)
            Save-McpState $true $newEnabled $mcpState.managed
            Sync-EnabledMcp
        }
        'disable' {
            $server = if ($Options.Count -ge 2) { $Options[1] } else { '' }
            if (-not $server) { Exit-Tailor 'usage: tailor mcp disable <server>' }
            if (-not ($registry.servers.PSObject.Properties.Name -contains $server)) {
                Exit-Tailor "unknown MCP server '$server'. Run 'tailor mcp list' to see available servers."
            }
            $newEnabled = @($mcpState.enabled | Where-Object { $_ -ne $server })
            Save-McpState $true $newEnabled $mcpState.managed
            Sync-EnabledMcp
        }
        default {
            Exit-Tailor "unknown mcp subcommand '$sub' (use: list, enable <server>, disable <server>)"
        }
    }
}

# ---------------------------------------------------------------- commands

function Test-GitRequirement {
    # TAILOR_SKIP_GIT_CHECK is for the test suite only.
    if ($env:TAILOR_SKIP_GIT_CHECK -ne '1') {
        Confirm-Git
    }
}

function Invoke-Install([string[]] $Options = @()) {
    $withMcp = New-Object System.Collections.Generic.List[string]
    if ($Options) {
        for ($i = 0; $i -lt $Options.Count; $i++) {
            if ($Options[$i] -eq '--with-mcp') {
                if (($i + 1) -ge $Options.Count) { Exit-Tailor '--with-mcp requires a server name' }
                $i++
                $withMcp.Add($Options[$i])
            }
            else {
                Exit-Tailor "unknown option for install: $($Options[$i])"
            }
        }
    }
    Test-GitRequirement
    New-Item -ItemType Directory -Path $TailorHome -Force | Out-Null
    Add-TailorToPath
    Update-TailorLink
    if ($withMcp.Count -gt 0) {
        foreach ($srv in $withMcp) {
            Invoke-McpCommand @('enable', $srv)
        }
    }
    else {
        Sync-EnabledMcp
        Invoke-OptionalMcpPrompt
    }
    Write-Info "tailor $(Get-CurrentVersion) is installed. Open a new terminal, start your AI tool and run the tailor command."
}

# Process arguments use Windows quoting rules and work in both PowerShell 5.1 and 7.
function Invoke-BoundedGit([string[]] $GitArguments) {
    $start = New-Object System.Diagnostics.ProcessStartInfo
    $start.FileName = (Get-Command git -CommandType Application | Select-Object -First 1).Source
    $start.Arguments = (@('-c', 'credential.helper=') + $GitArguments | ForEach-Object {
        '"' + ($_ -replace '(\\*)"', '$1$1\"' -replace '(\\+)$', '$1$1') + '"'
    }) -join ' '
    $start.UseShellExecute = $false
    $start.CreateNoWindow = $true
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    $start.RedirectStandardInput = $true
    $start.EnvironmentVariables['GIT_TERMINAL_PROMPT'] = '0'
    $start.EnvironmentVariables['GCM_INTERACTIVE'] = 'never'
    $start.EnvironmentVariables['GIT_SSH_COMMAND'] = 'ssh -o BatchMode=yes'
    $process = [Diagnostics.Process]::Start($start)
    try {
        $process.StandardInput.Close()
        $output = $process.StandardOutput.ReadToEndAsync()
        $errors = $process.StandardError.ReadToEndAsync()
        if (-not $process.WaitForExit(8000)) {
            if ($env:OS -eq 'Windows_NT') {
                & taskkill /PID $process.Id /T /F *> $null
            }
            if (-not $process.HasExited) { $process.Kill() }
            throw 'Git did not finish before the update deadline.'
        }
        if ($process.ExitCode -ne 0 -or -not $output.Wait(100) -or -not $errors.Wait(100)) {
            throw 'Git could not complete the release check or download.'
        }
        return $output.Result -split '\r?\n'
    }
    finally {
        $process.Dispose()
    }
}

function Save-ReleaseSnapshot([string] $Source, [string] $Version) {
    $snapshots = Join-Path $TailorHome 'snapshots'
    $destination = Join-Path $snapshots $Version
    if (Test-Path -LiteralPath $destination -PathType Container) { return }
    New-Item -ItemType Directory -Path $snapshots -Force | Out-Null
    $temporary = Join-Path $snapshots ('.new.' + [Guid]::NewGuid().ToString())
    New-Item -ItemType Directory -Path $temporary | Out-Null
    try {
        foreach ($entry in 'commands', 'core', 'skills', 'adapters', 'templates', 'models.json') {
            Copy-Item -LiteralPath (Join-Path $Source $entry) -Destination $temporary -Recurse
        }
        $mcpPath = Join-Path $Source 'mcp.json'
        if (Test-Path -LiteralPath $mcpPath) {
            Copy-Item -LiteralPath $mcpPath -Destination $temporary
        }
        [IO.Directory]::Move($temporary, $destination)
    }
    finally {
        if (Test-Path -LiteralPath $temporary) { Remove-Item -LiteralPath $temporary -Recurse -Force }
    }
}

function Invoke-ReleaseRelink([string] $Directory) {
    $shell = (Get-Process -Id $PID).Path
    $script = Join-Path $Directory 'bin/tailor.ps1'
    & $shell -NoProfile -ExecutionPolicy Bypass -File $script relink *> $null
    if ($LASTEXITCODE -ne 0) { throw 'relink failed' }
}

function Restore-Installation([string] $Current, [string] $Old, [string] $Staging, [string] $Pending) {
    [IO.File]::WriteAllText($Pending, '')
    if (Test-Path -LiteralPath $Current) {
        if (Test-Path -LiteralPath $Staging) { Remove-Item -LiteralPath $Staging -Recurse -Force }
        [IO.Directory]::Move($Current, $Staging)
    }
    [IO.Directory]::Move($Old, $Current)
    Invoke-ReleaseRelink $Current
    Remove-Item -LiteralPath $Pending -Force
}

function Invoke-ReleasePreflight([string] $Mode) {
    $current = Join-Path $TailorHome 'app'
    $old = Join-Path $TailorHome 'app.old'
    $staging = Join-Path $TailorHome 'app.new'
    $discarded = Join-Path $TailorHome 'app.discard'
    $pending = Join-Path $TailorHome 'relink.pending'
    $installed = Get-CurrentVersion
    if ($env:TAILOR_SOURCE -or $AppDir -notin @($current, $old) -or $installed -notmatch '^v[0-9]+\.[0-9]+\.[0-9]+$' -or
        (Test-Path -LiteralPath (Join-Path $AppDir '.tailor-development'))) { return }
    if ((Test-Path -LiteralPath $current) -and ((Get-Item -LiteralPath $current).Attributes -band [IO.FileAttributes]::ReparsePoint)) { return }

    # The OS releases the exclusive handle if PowerShell is interrupted.
    $lock = Join-Path $TailorHome 'release.lock'
    try { $lockFile = [IO.File]::Open($lock, [IO.FileMode]::OpenOrCreate, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None) }
    catch [IO.IOException] { return }
    try {
        if (Test-Path -LiteralPath $old) {
            Restore-Installation $current $old $staging $pending
            $installed = Get-CurrentVersion $current
        }
        elseif (Test-Path -LiteralPath $pending) {
            Invoke-ReleaseRelink $current
            Remove-Item -LiteralPath $pending -Force
        }
        if ($Mode -ne 'cli') { Save-ReleaseSnapshot $current $installed }
        if ((Test-Path -LiteralPath '.tailor/session/lock.json') -and $Mode -ne 'schema') { return }

        $stamp = Join-Path $TailorHome 'auto-update.last'
        $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
        $last = 0L
        if ($Mode -ne 'schema' -and (Test-Path -LiteralPath $stamp) -and
            [long]::TryParse([IO.File]::ReadAllText($stamp), [ref] $last) -and
            $last -ge 0 -and $last -le $now -and ($now - $last) -lt 86400) { return }
        [IO.File]::WriteAllText($stamp, [string] $now)
        try { $version = Get-LatestSemVer (Invoke-BoundedGit @('ls-remote', '--tags', '--refs', $TailorRepo, 'v*')) }
        catch { return }
        if (-not $version -or (Test-VersionAtLeast $installed $version)) { return }
        $tag = "v$version"

        foreach ($path in $staging, $discarded) {
            if (Test-Path -LiteralPath $path) { Remove-Item -LiteralPath $path -Recurse -Force }
        }
        try { Invoke-BoundedGit @('clone', '--quiet', '--no-checkout', '--depth', '1', '--branch', $tag, $TailorRepo, $staging) | Out-Null }
        catch { throw 'download failed; the current version keeps working.' }
        Invoke-Git @('-C', $staging, '-c', 'advice.detachedHead=false', 'checkout', '--quiet', $tag) | Out-Null
        if (-not (Test-Path -LiteralPath (Join-Path $staging 'bin/tailor.ps1') -PathType Leaf) -or
            -not (Test-Path -LiteralPath (Join-Path $staging 'core/start.md') -PathType Leaf)) {
            Remove-Item -LiteralPath $staging -Recurse -Force
            throw "release $tag is incomplete; the current version keeps working."
        }
        Save-ReleaseSnapshot $current $installed
        [IO.Directory]::Move($current, $old)
        try {
            [IO.Directory]::Move($staging, $current)
            Invoke-ReleaseRelink $current
            Save-ReleaseSnapshot $current $tag
            [IO.Directory]::Move($old, $discarded)
        }
        catch {
            Restore-Installation $current $old $staging $pending
            throw 'update failed; restored the previous version.'
        }
        Remove-Item -LiteralPath $discarded -Recurse -Force -ErrorAction SilentlyContinue
        return $tag
    }
    finally {
        $lockFile.Dispose()
    }
}

function Invoke-AgentPreflight([string[]] $Options) {
    $mode = if ($Options -contains '--schema') { 'schema' } else { 'agent' }
    try { Invoke-ReleasePreflight $mode | Out-Null }
    catch { [Console]::Error.WriteLine("warning: automatic update did not complete: $($_.Exception.Message)") }

    $pinFile = '.tailor/session/app-version'
    if ($mode -eq 'agent' -and (Test-Path -LiteralPath '.tailor/session/lock.json') -and (Test-Path -LiteralPath $pinFile)) {
        $pin = ([string] (Get-Content -LiteralPath $pinFile -Raw)).Trim()
        if ($pin -match '^v[0-9]+\.[0-9]+\.[0-9]+$') {
            $snapshot = Join-Path $TailorHome "snapshots/$pin"
            if (Test-Path -LiteralPath $snapshot -PathType Container) { return $snapshot }
            [Console]::Error.WriteLine("warning: the checkpoint's Tailor snapshot $pin is unavailable; check compatibility.")
        }
    }
    $current = Join-Path $TailorHome 'app'
    $backup = Join-Path $TailorHome 'app.old'
    $directory = $AppDir
    if ($directory -eq $current -and (Test-Path -LiteralPath $backup)) { $directory = $backup }
    if ($directory -eq $backup -and -not (Test-Path -LiteralPath $directory)) { $directory = $current }
    $version = Get-CurrentVersion $directory
    if ($version -match '^v[0-9]+\.[0-9]+\.[0-9]+$') {
        $snapshot = Join-Path $TailorHome "snapshots/$version"
        if (Test-Path -LiteralPath $snapshot -PathType Container) { return $snapshot }
    }
    return $directory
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

    Invoke-McpRemoveAllManaged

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
}

function Show-Usage {
    Write-Info @'
Usage: tailor <command>

Commands:
  install     Link tailor into every supported AI tool found on this computer.
  mcp         Manage optional MCP integrations (list, enable <name>, disable <name>).
  uninstall   Remove tailor from this computer (projects are never touched).
  version     Show the installed version (--report prints details for bug reports).

The AI commands (tailor, tailor-new-project, ...) run inside your AI tool, not here.
'@
}

if ($Command -in @('install', 'version', '--version', '-v', 'help', '--help', '-h', '') -and
    $env:TAILOR_PREFLIGHT_DONE -ne '1') {
    $updated = $null
    try { $updated = Invoke-ReleasePreflight 'cli' }
    catch { Write-Verbose $_.Exception.Message }
    if ($updated) {
        if ([Environment]::UserInteractive -and -not [Console]::IsOutputRedirected -and
            -not [Console]::IsErrorRedirected -and $Arguments -notcontains '--short') {
            [Console]::Error.WriteLine("Tailor updated to $updated. Open a new terminal.")
        }
        $shell = (Get-Process -Id $PID).Path
        $newScript = Join-Path $TailorHome 'app/bin/tailor.ps1'
        $previousPreflight = $env:TAILOR_PREFLIGHT_DONE
        try {
            $env:TAILOR_PREFLIGHT_DONE = '1'
            if ($Command) { & $shell -NoProfile -ExecutionPolicy Bypass -File $newScript $Command @Arguments }
            else { & $shell -NoProfile -ExecutionPolicy Bypass -File $newScript }
            exit $LASTEXITCODE
        }
        finally {
            $env:TAILOR_PREFLIGHT_DONE = $previousPreflight
        }
    }
}

if ($AppDir -eq (Join-Path $TailorHome 'app.old') -and -not (Test-Path -LiteralPath $AppDir)) {
    $AppDir = Join-Path $TailorHome 'app'
}

switch ($Command) {
    'install' { Invoke-Install $Arguments }
    'mcp' { Invoke-McpCommand $Arguments }
    '__agent-start' { Invoke-AgentPreflight $Arguments }
    'uninstall' { Invoke-Uninstall }
    { $_ -in @('version', '--version', '-v') } { Invoke-Version $Arguments }
    'relink' {
        Update-TailorLink
        Sync-EnabledMcp
        Invoke-OptionalMcpPrompt
    }
    { $_ -in @('help', '--help', '-h', '') } { Show-Usage }
    default {
        Show-Usage
        exit 2
    }
}

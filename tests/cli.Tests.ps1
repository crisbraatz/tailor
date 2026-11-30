# Pester 5+ tests for bin/tailor.ps1. Every test runs in a throwaway USERPROFILE; the real machine is never touched.

BeforeAll {
    $script:Repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
    $script:Cli = [IO.Path]::Combine($script:Repo, 'bin', 'tailor.ps1')
    # Windows PowerShell 5.1 is the minimum target; pwsh lets the suite run on other systems.
    $script:Shell = if (Get-Command powershell -ErrorAction SilentlyContinue) { 'powershell' } else { 'pwsh' }

    function Invoke-Tailor([string[]] $Arguments) {
        $output = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $script:Cli @Arguments 2>&1 | Out-String
        return [pscustomobject] @{ ExitCode = $LASTEXITCODE; Output = $output }
    }
}

Describe 'tailor.ps1' {
    BeforeEach {
        $script:Sandbox = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid().ToString())
        New-Item -ItemType Directory -Path $script:Sandbox | Out-Null
        $script:OriginalProfile = $env:USERPROFILE
        $script:OriginalPath = [Environment]::GetEnvironmentVariable('Path', 'User')
        $env:USERPROFILE = $script:Sandbox
        $env:TAILOR_HOME = Join-Path $script:Sandbox '.tailor'
        $env:TAILOR_SKIP_GIT_CHECK = '1'
        $env:TAILOR_ASSUME_YES = '1'
        New-Item -ItemType Directory -Path $env:TAILOR_HOME | Out-Null
    }

    AfterEach {
        [Environment]::SetEnvironmentVariable('Path', $script:OriginalPath, 'User')
        $env:USERPROFILE = $script:OriginalProfile
        Remove-Item Env:TAILOR_HOME, Env:TAILOR_SKIP_GIT_CHECK, Env:TAILOR_ASSUME_YES -ErrorAction SilentlyContinue
        Remove-Item $script:Sandbox -Recurse -Force -ErrorAction SilentlyContinue
    }

    It 'lists the four commands in help' {
        $result = Invoke-Tailor @('help')
        $result.ExitCode | Should -Be 0
        foreach ($command in 'install', 'update', 'uninstall', 'version') {
            $result.Output | Should -Match $command
        }
    }

    It 'exits with status 2 for an unknown command' {
        (Invoke-Tailor @('nonsense')).ExitCode | Should -Be 2
    }

    It 'prints dev as the version of a copy that is not a release' {
        $copy = Join-Path $script:Sandbox 'app'
        Copy-Item -Path $script:Repo -Destination $copy -Recurse
        Remove-Item (Join-Path $copy '.git') -Recurse -Force
        $cli = [IO.Path]::Combine($copy, 'bin', 'tailor.ps1')
        $output = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli version --short 2>&1 | Out-String
        $output.Trim() | Should -Be 'dev'
    }

    It 'links every command and the tier agents into Claude Code' {
        New-Item -ItemType Directory -Path (Join-Path $script:Sandbox '.claude') | Out-Null
        (Invoke-Tailor @('install')).ExitCode | Should -Be 0
        foreach ($command in Get-ChildItem (Join-Path $script:Repo 'commands') -Directory) {
            Join-Path $script:Sandbox ".claude/skills/$($command.Name)/SKILL.md" | Should -Exist
        }

        Join-Path $script:Sandbox '.claude/agents/tailor-worker.md' | Should -Exist
    }

    It 'never replaces folders it did not create' {
        $mine = Join-Path $script:Sandbox '.claude/skills/tailor'
        New-Item -ItemType Directory -Path $mine -Force | Out-Null
        Set-Content (Join-Path $mine 'notes.txt') 'mine'
        (Invoke-Tailor @('install')).Output | Should -Match 'skipping'
        Join-Path $mine 'notes.txt' | Should -Exist
    }

    It 'removes links of a tool that disappeared' {
        $antigravity = Join-Path $script:Sandbox '.gemini/antigravity-cli'
        $skills = Join-Path $script:Sandbox '.gemini/config/skills/tailor'
        New-Item -ItemType Directory -Path $antigravity -Force | Out-Null
        Invoke-Tailor @('install') | Out-Null
        $skills | Should -Exist
        Remove-Item $antigravity
        Invoke-Tailor @('relink') | Out-Null
        $skills | Should -Not -Exist
    }

    It 'does not count folders it created as a detected tool' {
        $vscode = Join-Path $script:Sandbox '.vscode'
        New-Item -ItemType Directory -Path $vscode | Out-Null
        Invoke-Tailor @('install') | Out-Null
        Join-Path $script:Sandbox '.copilot/skills/tailor' | Should -Exist
        Remove-Item $vscode -Force
        Invoke-Tailor @('relink') | Out-Null
        Join-Path $script:Sandbox '.copilot/skills/tailor' | Should -Not -Exist
    }

    It 'uninstalls links, PATH entry and home folder, keeping user files' {
        $mine = Join-Path $script:Sandbox '.claude/skills/my-skill'
        New-Item -ItemType Directory -Path $mine -Force | Out-Null
        Invoke-Tailor @('install') | Out-Null
        (Invoke-Tailor @('uninstall')).ExitCode | Should -Be 0
        Join-Path $script:Sandbox '.claude/skills/tailor' | Should -Not -Exist
        $mine | Should -Exist
        $env:TAILOR_HOME | Should -Not -Exist
        [Environment]::GetEnvironmentVariable('Path', 'User') | Should -Not -Match '\.tailor'
    }
}

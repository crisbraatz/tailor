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

    It 'lists the commands in help' {
        $result = Invoke-Tailor @('help')
        $result.ExitCode | Should -Be 0
        foreach ($command in 'install', 'update', 'auto-update', 'uninstall', 'version') {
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
    It 'updates signed releases only after opt-in and the daily interval' {
        $remote = Join-Path $script:Sandbox 'remote'
        $key = Join-Path $script:Sandbox 'test-key'
        $emptyPassphrase = if ($PSVersionTable.PSVersion.Major -le 5) { '""' } else { '' }
        & ssh-keygen -q -t ed25519 -N $emptyPassphrase -f $key
        $LASTEXITCODE | Should -Be 0
        & git init --quiet $remote
        New-Item -ItemType Directory -Path (Join-Path $remote 'bin'), (Join-Path $remote 'trust'),
            (Join-Path $remote 'commands'), (Join-Path $remote 'adapters') | Out-Null
        Copy-Item $script:Cli (Join-Path $remote 'bin/tailor.ps1')
        Set-Content (Join-Path $remote 'commands/.keep') ''
        Set-Content (Join-Path $remote 'adapters/.keep') ''
        Set-Content (Join-Path $remote 'trust/allowed_signers') "test-release $(Get-Content "$key.pub")" -Encoding Ascii
        $fixtureGit = @('-C', $remote, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid',
            '-c', 'commit.gpgsign=false', '-c', 'gpg.format=ssh', '-c', "user.signingkey=$key")
        Set-Content (Join-Path $remote 'release-marker') 'first'
        & git @fixtureGit add .
        & git @fixtureGit commit --quiet -m first
        & git @fixtureGit tag -s -m first v1.0.0
        $LASTEXITCODE | Should -Be 0

        $installed = Join-Path $env:TAILOR_HOME 'app'
        & git clone --quiet --branch v1.0.0 -c advice.detachedHead=false $remote $installed
        $LASTEXITCODE | Should -Be 0
        $cli = Join-Path $installed 'bin/tailor.ps1'
        $stamp = Join-Path $env:TAILOR_HOME 'auto-update.last'
        $previousRepo = $env:TAILOR_REPO
        $env:TAILOR_REPO = $remote
        Push-Location $script:Sandbox
        try {
            & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli auto-update check
            $stamp | Should -Not -Exist
            & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli auto-update on
            & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli auto-update check
            $stamp | Should -Exist

            Set-Content (Join-Path $remote 'release-marker') 'second'
            & git @fixtureGit add .
            & git @fixtureGit commit --quiet -m second
            & git @fixtureGit tag -s -m second v1.1.0
            $LASTEXITCODE | Should -Be 0
            & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli auto-update check
            (Get-Content (Join-Path $installed 'release-marker')) | Should -Be 'first'
            Set-Content $stamp '1'
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli auto-update check 2>&1 | Out-String
            $result | Should -Match 'TAILOR_UPDATE_APPLIED'
            (Get-Content (Join-Path $installed 'release-marker')) | Should -Be 'second'
            Join-Path $env:TAILOR_HOME 'app.old' | Should -Not -Exist

            Set-Content (Join-Path $remote 'bin/tailor.ps1') 'exit 1'
            & git @fixtureGit add .
            & git @fixtureGit commit --quiet -m third
            & git @fixtureGit tag -s -m third v1.2.0
            $LASTEXITCODE | Should -Be 0
            Set-Content $stamp '1'
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli auto-update check 2>&1 | Out-String
            $result | Should -Match 'restored the previous version'
            $result | Should -Not -Match 'TAILOR_UPDATE_APPLIED'
            (Get-Content (Join-Path $installed 'release-marker')) | Should -Be 'second'
        }
        finally {
            Pop-Location
            $env:TAILOR_REPO = $previousRepo
        }
    }
}

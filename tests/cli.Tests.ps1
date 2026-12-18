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
        $env:TAILOR_SKIP_NODE_CHECK = '1'
        $env:TAILOR_ASSUME_YES = '1'
        New-Item -ItemType Directory -Path $env:TAILOR_HOME | Out-Null
    }

    AfterEach {
        [Environment]::SetEnvironmentVariable('Path', $script:OriginalPath, 'User')
        $env:USERPROFILE = $script:OriginalProfile
        Remove-Item Env:TAILOR_HOME, Env:TAILOR_SKIP_GIT_CHECK, Env:TAILOR_SKIP_NODE_CHECK, Env:TAILOR_ASSUME_YES -ErrorAction SilentlyContinue
        Remove-Item $script:Sandbox -Recurse -Force -ErrorAction SilentlyContinue
    }

    It 'lists only install, uninstall, and version in help and rejects retired public mcp command' {
        $result = Invoke-Tailor @('help')
        $result.ExitCode | Should -Be 0
        foreach ($command in 'install', 'uninstall', 'version') {
            $result.Output | Should -Match $command
        }
        $result.Output | Should -Not -Match '  mcp '
        (Invoke-Tailor @('mcp')).ExitCode | Should -Be 2
    }

    It 'omits and rejects manual self-update commands' {
        (Invoke-Tailor @('help')).Output | Should -Not -Match 'auto-update|Update to'
        (Invoke-Tailor @('update')).ExitCode | Should -Be 2
        (Invoke-Tailor @('auto-update')).ExitCode | Should -Be 2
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

    It 'links every command and the two-tier agents into Claude Code with model: opus on heavy skills' {
        New-Item -ItemType Directory -Path (Join-Path $script:Sandbox '.claude') | Out-Null
        (Invoke-Tailor @('install')).ExitCode | Should -Be 0
        foreach ($command in Get-ChildItem (Join-Path $script:Repo 'commands') -Directory) {
            $skillFile = Join-Path $script:Sandbox ".claude/skills/$($command.Name)/SKILL.md"
            $skillFile | Should -Exist
            if ($command.Name -ne 'tailor' -and $command.Name -ne 'tailor-preferences') {
                Select-String -Path $skillFile -Pattern '^model: opus$' -Quiet | Should -BeTrue
            }
        }

        Join-Path $script:Sandbox '.claude/agents/tailor-planner.md' | Should -Exist
        Join-Path $script:Sandbox '.claude/agents/tailor-worker.md' | Should -Exist
        Join-Path $script:Sandbox '.claude/agents/tailor-scout.md' | Should -Not -Exist
    }

    It 'retires Tailor-owned scout definitions while preserving user-customized agent files' {
        $copilotAgents = Join-Path $script:Sandbox '.copilot/agents'
        New-Item -ItemType Directory -Path (Join-Path $script:Sandbox '.copilot/session-state'), $copilotAgents -Force | Out-Null
        Set-Content -Path (Join-Path $copilotAgents 'tailor-scout.agent.md') -Value @(
            '---', 'name: tailor-scout', 'description: Tailor low-tier agent.', '---', '',
            'You are a low-tier scout of Tailor.'
        )
        Set-Content -Path (Join-Path $copilotAgents 'tailor-worker.agent.md') -Value @(
            '---', 'name: tailor-worker', 'description: Custom worker.', '---', '',
            'Custom worker instructions.'
        )
        (Invoke-Tailor @('install')).ExitCode | Should -Be 0
        Join-Path $copilotAgents 'tailor-scout.agent.md' | Should -Not -Exist
        (Get-Content (Join-Path $copilotAgents 'tailor-worker.agent.md') -Raw) | Should -Match 'Custom worker instructions\.'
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
        Join-Path $script:Sandbox '.gemini/skills/tailor' | Should -Not -Exist
        Remove-Item $antigravity
        Invoke-Tailor @('relink') | Out-Null
        $skills | Should -Not -Exist
    }

    It 'links universal skills and detects opencode, cursor, and gemini-cli cleanly' {
        New-Item -ItemType Directory -Path (Join-Path $script:Sandbox '.config/opencode'), (Join-Path $script:Sandbox '.cursor'), (Join-Path $script:Sandbox '.gemini') -Force | Out-Null
        Set-Content -Path (Join-Path $script:Sandbox '.gemini/settings.json') -Value '{}'
        (Invoke-Tailor @('install')).ExitCode | Should -Be 0
        Join-Path $script:Sandbox '.agents/skills/tailor/SKILL.md' | Should -Exist
        Join-Path $script:Sandbox '.config/opencode/skills/tailor/SKILL.md' | Should -Exist
        Join-Path $script:Sandbox '.config/opencode/agents/tailor-planner.md' | Should -Exist
        Join-Path $script:Sandbox '.config/opencode/agents/tailor-worker.md' | Should -Exist
        Join-Path $script:Sandbox '.cursor/skills/tailor/SKILL.md' | Should -Exist
        Join-Path $script:Sandbox '.cursor/agents/tailor-planner.md' | Should -Exist
        Join-Path $script:Sandbox '.gemini/skills/tailor/SKILL.md' | Should -Exist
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
    It 'shares the automatic check and retains a consistent protocol across releases' {
        $remote = Join-Path $script:Sandbox 'remote'
        & git init --quiet $remote
        New-Item -ItemType Directory -Path (Join-Path $remote 'bin'),
            (Join-Path $remote 'commands'), (Join-Path $remote 'adapters') | Out-Null
        Copy-Item $script:Cli (Join-Path $remote 'bin/tailor.ps1')
        foreach ($entry in 'core', 'skills', 'templates', 'models.json') {
            Copy-Item -LiteralPath (Join-Path $script:Repo $entry) -Destination $remote -Recurse
        }
        Set-Content (Join-Path $remote 'commands/.keep') ''
        Set-Content (Join-Path $remote 'adapters/.keep') ''
        $fixtureGit = @('-C', $remote, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid',
            '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false')
        Set-Content (Join-Path $remote 'release-marker') 'first'
        & git @fixtureGit add .
        & git @fixtureGit commit --quiet -m first
        & git @fixtureGit tag -a -m 'Tailor v1.0.0' v1.0.0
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
            # TAILOR_HOME is the sandbox's .tailor. Use a separate working directory for the project.
            $projectRoot = Join-Path $script:Sandbox 'project'
            $project = Join-Path $projectRoot '.tailor/session'
            New-Item -ItemType Directory -Path $project -Force | Out-Null
            Set-Location $projectRoot
            Set-Content (Join-Path $project 'lock.json') 'checkpoint'
            $first = (& $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli __agent-start | Out-String).Trim()
            $first | Should -Be (Join-Path $env:TAILOR_HOME 'snapshots/v1.0.0')
            $stamp | Should -Not -Exist
            Remove-Item (Join-Path $project 'lock.json')
            $lockFile = [IO.File]::Open((Join-Path $env:TAILOR_HOME 'release.lock'), [IO.FileMode]::OpenOrCreate,
                [IO.FileAccess]::ReadWrite, [IO.FileShare]::None)
            try {
                $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli version --short 2>&1 | Out-String
                $result.Trim() | Should -Be 'v1.0.0'
                $stamp | Should -Not -Exist
            }
            finally {
                $lockFile.Dispose()
            }
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli version --short 2>&1 | Out-String
            $result.Trim() | Should -Be 'v1.0.0'
            $stamp | Should -Exist

            Set-Content (Join-Path $remote 'release-marker') 'second'
            & git @fixtureGit add .
            & git @fixtureGit commit --quiet -m second
            & git @fixtureGit tag -a -m 'Tailor v1.1.0' v1.1.0
            & git @fixtureGit update-ref refs/tags/published-v1.1.0 HEAD
            $LASTEXITCODE | Should -Be 0
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli __agent-start | Out-String
            $result.Trim() | Should -Be $first
            (Get-Content (Join-Path $installed 'release-marker')) | Should -Be 'first'
            Set-Content (Join-Path $project 'lock.json') 'checkpoint'
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli __agent-start --schema 2>&1 | Out-String
            $result.Trim() | Should -Be (Join-Path $env:TAILOR_HOME 'snapshots/v1.1.0')
            (Get-Content (Join-Path $installed 'release-marker')) | Should -Be 'second'
            (Get-Content (Join-Path $project 'lock.json')) | Should -Be 'checkpoint'
            Set-Content (Join-Path $project 'app-version') 'v1.0.0'
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli __agent-start | Out-String
            $result.Trim() | Should -Be $first
            Remove-Item (Join-Path $project 'lock.json')
            Join-Path $env:TAILOR_HOME 'app.old' | Should -Not -Exist

            Set-Content (Join-Path $remote 'release-marker') 'third'
            & git @fixtureGit add .
            & git @fixtureGit commit --quiet -m third
            & git @fixtureGit tag -a -m 'Tailor v1.2.0' v1.2.0
            & git @fixtureGit update-ref refs/tags/published-v1.2.0 HEAD
            $LASTEXITCODE | Should -Be 0
            Set-Content $stamp '1'
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli version --short 2>&1 | Out-String
            $result.Trim() | Should -Be 'v1.2.0'
            (Get-Content (Join-Path $installed 'release-marker')) | Should -Be 'third'

            Set-Content (Join-Path $remote 'bin/tailor.ps1') 'exit 1'
            & git @fixtureGit add .
            & git @fixtureGit commit --quiet -m fourth
            & git @fixtureGit tag -a -m 'Tailor v1.3.0' v1.3.0
            & git @fixtureGit update-ref refs/tags/published-v1.3.0 HEAD
            $LASTEXITCODE | Should -Be 0
            Set-Content $stamp '1'
            $result = & $script:Shell -NoProfile -ExecutionPolicy Bypass -File $cli __agent-start 2>&1 | Out-String
            $result | Should -Match 'restored the previous version'
            ($result.Trim() -split '\r?\n')[-1] | Should -Be (Join-Path $env:TAILOR_HOME 'snapshots/v1.2.0')
            (Get-Content (Join-Path $installed 'release-marker')) | Should -Be 'third'
        }
        finally {
            Pop-Location
            $env:TAILOR_REPO = $previousRepo
        }
    }

    It 'keeps default installs MCP-free, writes opt-in MCP idempotently without clobbering user entries, and removes only managed entries on uninstall' {
        New-Item -ItemType Directory -Path `
            (Join-Path $script:Sandbox '.claude'), `
            (Join-Path $script:Sandbox '.codex'), `
            (Join-Path $script:Sandbox '.gemini/antigravity-cli'), `
            (Join-Path $script:Sandbox '.gemini/config'), `
            (Join-Path $script:Sandbox '.copilot/session-state'), `
            (Join-Path $script:Sandbox '.config/opencode') -Force | Out-Null

        # Default install remains MCP-free
        (Invoke-Tailor @('install')).ExitCode | Should -Be 0
        Join-Path $script:Sandbox '.claude.json' | Should -Not -Exist
        Join-Path $script:Sandbox '.codex/config.toml' | Should -Not -Exist
        (Invoke-Tailor @('__mcp', 'list')).Output | Should -Match 'chrome-devtools.*\[disabled\]'

        (Invoke-Tailor @('__mcp', 'mark-prompted')).ExitCode | Should -Be 0
        $promptState = Get-Content (Join-Path $env:TAILOR_HOME 'mcp-state.json') -Raw | ConvertFrom-Json
        $promptState.prompted | Should -BeTrue

        # Seed unrelated user server + user-managed chrome-devtools in Antigravity
        Set-Content -Path (Join-Path $script:Sandbox '.claude.json') -Value '{"mcpServers":{"my-server":{"command":"echo","args":["hi"]}}}'
        Set-Content -Path (Join-Path $script:Sandbox '.codex/config.toml') -Value @('[mcp_servers.my-codex]', 'command = "echo"', 'args = ["ok"]')
        Set-Content -Path (Join-Path $script:Sandbox '.gemini/config/mcp_config.json') -Value '{"mcpServers":{"chrome-devtools":{"command":"custom-chrome","args":[]}}}'

        $enable = Invoke-Tailor @('__mcp', 'enable', 'chrome-devtools')
        $enable.ExitCode | Should -Be 0
        $enable.Output | Should -Match "skipping MCP 'chrome-devtools'"

        $claude = Get-Content (Join-Path $script:Sandbox '.claude.json') -Raw | ConvertFrom-Json
        $claude.mcpServers.'my-server'.command | Should -Be 'echo'
        $claude.mcpServers.'chrome-devtools'.type | Should -Be 'stdio'
        $claude.mcpServers.'chrome-devtools'.args | Should -Contain '--no-usage-statistics'

        $opencode = Get-Content (Join-Path $script:Sandbox '.config/opencode/opencode.json') -Raw | ConvertFrom-Json
        $opencode.mcp.servers.'chrome-devtools'.type | Should -Be 'local'
        $opencode.mcp.servers.'chrome-devtools'.command[0] | Should -Be 'npx'

        $agy = Get-Content (Join-Path $script:Sandbox '.gemini/config/mcp_config.json') -Raw | ConvertFrom-Json
        $agy.mcpServers.'chrome-devtools'.command | Should -Be 'custom-chrome'

        (Get-Content (Join-Path $script:Sandbox '.codex/config.toml') -Raw) | Should -Match '\[mcp_servers\.chrome-devtools\]'

        # Uninstall cleans only Tailor-managed MCP entries
        (Invoke-Tailor @('uninstall')).ExitCode | Should -Be 0
        $claudeAfter = Get-Content (Join-Path $script:Sandbox '.claude.json') -Raw | ConvertFrom-Json
        $claudeAfter.mcpServers.'my-server'.command | Should -Be 'echo'
        ($null -ne $claudeAfter.mcpServers.PSObject.Properties['chrome-devtools']) | Should -BeFalse
        (Get-Content (Join-Path $script:Sandbox '.codex/config.toml') -Raw) | Should -Not -Match '\[mcp_servers\.chrome-devtools\]'
        (Get-Content (Join-Path $script:Sandbox '.codex/config.toml') -Raw) | Should -Match '\[mcp_servers\.my-codex\]'
        $agyAfter = Get-Content (Join-Path $script:Sandbox '.gemini/config/mcp_config.json') -Raw | ConvertFrom-Json
        $agyAfter.mcpServers.'chrome-devtools'.command | Should -Be 'custom-chrome'
    }
}

Describe 'Stable release selection' {
    It 'uses the same canonical numeric ordering as POSIX' {
        foreach ($file in 'install.ps1', 'bin/tailor.ps1') {
            $source = Get-Content (Join-Path $script:Repo $file) -Raw
            $selector = [regex]::Match($source, '(?ms)^function Get-LatestSemVer.*?^}').Value
            . ([scriptblock]::Create($selector))
            Get-LatestSemVer (Get-Content (Join-Path $script:Repo 'tests/stable-tags.txt')) | Should -Be '1.10.0'
        }
    }
}

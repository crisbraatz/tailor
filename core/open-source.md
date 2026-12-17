# Community files for open-source projects

Use this checklist during project setup or adoption when the user confirms the project is open
source or the repository already declares an open-source license and documents that intent. Treat an
open-source license, repository visibility (`public` vs. `private`), and product availability (who can
use the product) as distinct decisions: a public remote or a public website alone does not establish an
open-source license. If the evidence is unclear, confirm the project's purpose in the interview.

Inspect the root and the host's supported locations for existing files. Recognize equivalent names,
formats and templates, including translated READMEs, split license files, issue forms and merge request
templates. For a docs-only starter repository, allow the community files below and their equivalents
in supported locations. Treat application code, workflows and unrelated files as existing project
content.

Offer the missing standard files and any applicable optional files as one checklist. Mark the optional
files clearly and explain why they fit. Ask one question that lets the user approve all, select a
subset, or skip the checklist. Record the approved filenames in the interview checkpoint and plan.
Write only the missing files the user accepted and follow the documentation language in the interview
protocol. Preserve existing files and their license terms.

For approved items use the English starters in `~/.tailor/app/templates/community/`.
Match lowercase filenames with hyphens, then render in the agreed language and format.
Replace every angle-bracket field with verified project details, omit irrelevant sections
and confirm missing policy or contact information. Never infer a license.

| File | What it should cover |
| --- | --- |
| `README.md` | Audience-first overview, current availability, verified next action, and authoritative badges in order ([project-readme.md](project-readme.md)). |
| `LICENSE` | The full standard text of the license approved by the user. Use the applicable copyright details. |
| `CHANGELOG.md` | Notable released changes or an Unreleased section before the first release. |
| `CONTRIBUTING.md` | How to build, test, and submit changes. |
| `CODE_OF_CONDUCT.md` | Participation standards and a way to report conduct concerns. |
| `SECURITY.md` | Supported versions and an actual private channel for vulnerability reports. |
| `SUPPORT.md` | Where to get help, ask questions, and report bugs. |
| `.github/ISSUE_TEMPLATE/bug_report.md` | Reproduction, expected behavior, actual behavior, and environment. |
| `.github/ISSUE_TEMPLATE/feature_request.md` | Problem, use case, and proposed behavior. |
| `.github/pull_request_template.md` | Summary, verification, and related issue when relevant. |

The template paths in the table are for GitHub. Use `.gitlab/issue_templates/` and
`.gitlab/merge_request_templates/` for GitLab. For another or unknown host, use its conventions once
confirmed and give the user the common Markdown files in the meantime.

## Optional files

For approved items use the English starters in `~/.tailor/app/templates/community/`.
Match lowercase filenames with hyphens, then render in the agreed language and format.
Replace every angle-bracket field with verified project details, omit irrelevant sections
and confirm missing policy or contact information. Never infer a license.

| File | When to suggest it | What it should cover |
| --- | --- | --- |
| `ACCESSIBILITY.md` | The project has a public user interface. | Accessibility goals, known barriers, and how to report an issue. |
| `CODEOWNERS` | The repository host supports code owners and people or teams are assigned to review specific areas. | The confirmed repository paths and eligible owners, using the host's location and syntax. |

Verify links, commands, supported versions and contact routes before saving. Route security concerns
away from public issue templates.

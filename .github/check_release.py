"""Validate a stable release against the tagged checkout and published versions."""

import hashlib
import os
import re
import subprocess
from pathlib import Path

PREFIX = "v"
BRANCH = "main"
NUMBER = r"(0|[1-9][0-9]*)"
PATTERN = re.compile(re.escape(PREFIX) + r"\.".join([NUMBER] * 3))


def version(tag):
    match = PATTERN.fullmatch(tag)
    if not match:
        raise ValueError(f"Invalid stable tag: {tag}")
    return tuple(map(int, match.groups()))


def latest(tags):
    return max((tag for tag in tags if PATTERN.fullmatch(tag)), key=version, default=None)


def validate(tag, tags, published, skipped=()):
    """Acknowledge gaps explicitly. Compare against the last published release."""
    current = version(tag)
    if tag not in tags or latest(tags) != tag:
        raise ValueError("Missing or stale release tag")
    previous = latest(published)
    if previous and (previous not in tags or version(previous) >= current):
        raise ValueError("Published release missing its tag, duplicated or newer")
    gaps = {t for t in tags if PATTERN.fullmatch(t) and t != tag
            and (not previous or version(t) > version(previous))}
    if set(skipped) != gaps or len(skipped) != len(gaps):
        raise ValueError(f"Review unpublished tags before proceeding: {sorted(gaps)}")
    return previous


def notes(text, number):
    sections = re.split(r"^##[ \t]+", text, flags=re.M)[1:]
    matches = [s.partition("\n")[2] for s in sections
               if s.split() and s.split()[0] in (number, f"[{number}]")]
    if len(matches) != 1 or not re.search(r"^[^#\s]", matches[0], re.M):
        raise ValueError("Expected exactly one nonempty changelog section")
    return matches[0]


def render(body, previous, tag, repo, checksums):
    text = body.rstrip() + "\n\n### Verification\n\n"
    text += "The tagged commit passed static validation, POSIX tests on Ubuntu and macOS, "
    text += "and Windows tests (aggregated by `verify`).\n\n"
    text += f"Installer SHA-256 checksums\n\n```text\n{checksums}```\n"
    if previous:
        text += f"\n[Full changelog](https://github.com/{repo}/compare/{previous}...{tag})\n"
    return text


def run(*args):
    return subprocess.check_output(args, text=True).strip()


def main():
    tag = os.environ["GITHUB_REF_NAME"]
    version(tag)
    if run("git", "rev-parse", f"refs/tags/{tag}^{{commit}}") != run("git", "rev-parse", "HEAD"):
        raise ValueError("Checkout differs from the tagged revision")
    run("git", "merge-base", "--is-ancestor", "HEAD", f"refs/remotes/origin/{BRANCH}")
    if run("git", "cat-file", "-t", f"refs/tags/{tag}") != "tag":
        raise ValueError("Expected an annotated release tag")
    body = notes(Path("CHANGELOG.md").read_text(), tag[len(PREFIX):])
    skipped = re.findall(r"^<!-- supersedes-unpublished: (\S+) -->[ \t]*$", body, re.M)
    body = re.sub(r"^<!-- supersedes-unpublished: \S+ -->[ \t]*\n?", "", body, flags=re.M)
    if not re.search(r"^[^#\s]", body, re.M):
        raise ValueError("Missing release notes")
    releases = run("gh", "api", "--paginate", "repos/{owner}/{repo}/releases?per_page=100",
                   "--jq", ".[] | select(.draft == false and .prerelease == false) | .tag_name")
    previous = validate(tag, run("git", "tag").splitlines(), releases.splitlines(), skipped)
    if previous:
        run("git", "merge-base", "--is-ancestor", f"refs/tags/{previous}^{{commit}}", "HEAD")
    checksums = "".join(
        f"{hashlib.sha256(Path(name).read_bytes()).hexdigest()}  {name}\n"
        for name in ("install.sh", "install.ps1")
    )
    Path("SHA256SUMS").write_text(checksums)
    text = render(body, previous, tag, os.environ["GITHUB_REPOSITORY"], checksums)
    (Path(os.environ["RUNNER_TEMP"]) / "notes.md").write_text(text)
    print(f"Validated {previous} -> {tag}")


if __name__ == "__main__":
    main()

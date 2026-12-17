import os
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import check_release
import unittest

from check_release import PREFIX, latest, notes, render, validate, version


class ReleaseTests(unittest.TestCase):
    def test_stable_only(self):
        for value in ("1.0", "1.00.0", "1.0.0-rc.1", "1.2.3+build", "1.2.3x"):
            with self.assertRaises(ValueError):
                version(PREFIX + value)

    def test_numeric_and_scoped(self):
        tags = [PREFIX + v for v in ("1.10.0", "1.9.9", "2.0.0-beta")]
        self.assertEqual(latest(tags + ["other-v9.0.0"]), tags[0])

    def test_history(self):
        old, new = PREFIX + "1.0.0", PREFIX + "1.0.1"
        self.assertIsNone(validate(old, [old], []))
        self.assertEqual(validate(new, [old, new], [old]), old)
        for tag, tags, history in [(old, [old, new], [new]), (new, [old], [old]),
                                   (new, [old, new], []), (new, [old, new], [old, new])]:
            with self.assertRaises(ValueError):
                validate(tag, tags, history)

    def test_recovery_compares_to_last_publication(self):
        old, failed, new = "v1.0.0", "v1.0.1", "v1.0.2"
        tags = [old, failed, new]
        self.assertEqual(validate(new, tags, [old], [failed]), old)
        self.assertIsNone(validate(new, [failed, new], [], [failed]))
        for gaps in ([], [old], [failed, failed], [failed, new]):
            with self.assertRaises(ValueError):
                validate(new, tags, [old], gaps)
        with self.assertRaises(ValueError):
            validate(new, tags, [new], [failed])

    def test_verification_and_compare_link(self):
        text = render("Changes", "v1.0.0", "v1.0.2", "owner/repo", "sum  install.sh\n")
        self.assertIn("verify", text)
        self.assertIn("sum  install.sh", text)
        self.assertIn("owner/repo/compare/v1.0.0...v1.0.2", text)
        self.assertNotIn("/compare/", render("First", None, "v1.0.0", "o/r", ""))

    def test_release_artifacts(self):
        original = Path.cwd()
        with TemporaryDirectory() as temp, patch.dict(os.environ, {
            "GITHUB_REF_NAME": "v1.0.2", "GITHUB_REPOSITORY": "owner/repo", "RUNNER_TEMP": temp
        }), patch.object(check_release, "run", side_effect=[
            "sha", "sha", "", "tag", "v1.0.0", "v1.0.0\nv1.0.1\nv1.0.2", ""
        ]):
            try:
                os.chdir(temp)
                for name in ("install.sh", "install.ps1"):
                    Path(name).write_bytes(b"")
                Path("CHANGELOG.md").write_text(
                    "## 1.0.2\n<!-- supersedes-unpublished: v1.0.1 -->\n- Fixed.\n")
                check_release.main()
                text = Path("notes.md").read_text()
                sums = Path("SHA256SUMS").read_text()
                self.assertEqual(len(sums.splitlines()), 2)
                self.assertIn(sums, text)
                self.assertIn("compare/v1.0.0...v1.0.2", text)
                self.assertNotIn("supersedes-unpublished", text)
            finally:
                os.chdir(original)

    def test_notes(self):
        body = "## [1.0.0] - date\n### Added\n- Feature\n"
        self.assertEqual(notes(body + "## 0.9.0\n- Old", "1.0.0"), "### Added\n- Feature\n")
        for bad in ("", body * 2, "## 1.0.0\n### Added\n", "## 1.0.01\n- Other"):
            with self.assertRaises(ValueError):
                notes(bad, "1.0.0")


if __name__ == "__main__":
    unittest.main()

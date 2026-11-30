"""Refresh the cache versions, script integrity values, and CSP for the site."""

import argparse
import base64
import hashlib
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PAGES = {"index.html": 14, "resume.html": 2, "resume-view.html": 2}
SCRIPT = re.compile(r'(<script integrity=")[^"]+(" src=")([^"]+)("></script>)')
STYLESHEET = re.compile(r'(href=")(styles\.css(?:\?[^"]*)?)(")')


def asset_hash(url):
    parts = urlsplit(url)
    path = Path(parts.path)
    if parts.scheme or parts.netloc or parts.fragment or path.is_absolute() or ".." in path.parts:
        raise ValueError(f"Expected a local asset URL, got {url!r}")
    return parts.path, hashlib.sha256((ROOT / path).read_bytes()).digest()


def refresh(source, script_count):
    policy_hashes = []

    def script(match):
        path, digest = asset_hash(match[3])
        integrity = "sha256-" + base64.b64encode(digest).decode("ascii")
        policy_hashes.append(f"'{integrity}'")
        return f"{match[1]}{integrity}{match[2]}{path}?v={digest.hex()[:16]}{match[4]}"

    def stylesheet(match):
        path, digest = asset_hash(match[2])
        return f"{match[1]}{path}?v={digest.hex()[:16]}{match[3]}"

    source, scripts = SCRIPT.subn(script, source)
    source, stylesheets = STYLESHEET.subn(stylesheet, source)
    source, policies = re.subn(
        r"\bscript-src [^;]+;",
        "script-src " + " ".join(dict.fromkeys(policy_hashes)) + ";",
        source,
    )
    if (scripts, stylesheets, policies) != (script_count, 1, 1):
        raise ValueError(f"Unexpected counts for scripts, stylesheet, and CSP: {(scripts, stylesheets, policies)}")
    return source


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report stale values without writing files.")
    args = parser.parse_args()

    updates = {}
    for name, count in PAGES.items():
        page = ROOT / name
        source = page.read_bytes().decode("utf-8")
        refreshed = refresh(source, count)
        if source != refreshed:
            updates[page] = refreshed.encode("utf-8")

    if args.check and updates:
        parser.exit(1, "Stale asset versions or hashes in " + ", ".join(page.name for page in updates) + "\n")
    for page, contents in updates.items():
        page.write_bytes(contents)


if __name__ == "__main__":
    main()

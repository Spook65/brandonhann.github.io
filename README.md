# Midnight Reef V15.29

Local release candidate for `Spook65/brandonhann.github.io`. The approved V15.28 backup is the visual comparison baseline. See the media inventory for the remaining distribution questions.

## Local preview

Run `python3 -m http.server 8765 --bind 127.0.0.1` from this folder and open `http://127.0.0.1:8765/`. To test the production subpath, mount this folder at `/brandonhann.github.io/` on loopback. Use HTTP for browser integrity checks.

After editing `styles.css` or any script, run `python3 tools/refresh_script_hashes.py`. It derives the `?v=` value from each file’s SHA-256 and updates the full script integrity and CSP values in all three pages. Run it with `--check` to verify the HTML without writing files. Production assets from an earlier release with different filenames can be retained for cached pages after their contents are approved. A query version selects a new cache key. The static server still serves the current file at that path, so a missed request for an older script can be rejected by the older page’s integrity check.

Music starts with Play or an explicit queue selection and continues across hash navigation. Entering the PDF viewer pauses radio playback. The interactive site restores the selected track, playback position, and volume in the same tab. The old `?experience=guardian` URL opens Home and removes the retired parameter. The standalone résumé retains its old entry anchors, and the main site, PDF viewer, and text résumé retain relative paths.

## Public résumé

The stable URL is `assets/resume/Brandon-Hann-Resume.pdf`. V15.28 removes the C2PA associated file and its signed manifest from the revised PDF. The previous provenance attestation is no longer carried by this copy and does not attest to its revised bytes. The V15.27 original retains its own provenance data. The new PDF keeps selectable text, the two public profile links, and its visual layout. Its document metadata contains only the public title. The two embedded font programs retain their third-party copyright notices. Keep private résumé sources outside the publishing tree.

See [the media inventory](MEDIA_PROVENANCE.md) for rights status and [the Memories instructions](assets/memories/README.md) before adding photographs.

## Production settings, for the approved cutover

- Use the existing branch-based GitHub Pages configuration. The proposed source is `release/midnight-reef` at `/ (root)`, with HTTPS enforced, the existing project URL, and `.nojekyll` at the root. Keep the production and default branches intact.
- The homepage is eligible for indexing as approved. Its canonical URL is `https://spook65.github.io/brandonhann.github.io/`. The standalone text résumé and PDF viewer retain `noindex,nofollow,noarchive`. The stable PDF URL remains publicly accessible after deployment.
- After approval, use a clean release tree containing only approved website files and required legacy assets. Verify the `github-pages` environment admits the new branch and retains `release/v2-pages` for rollback. Recheck hashes, public routes, and the deployed commit SHA during cutover.
- Roll back by restoring the Pages source to `release/v2-pages` at `/ (root)`. Audit baseline SHA is `bbc8130c0a7013fceb8948e36bfce009c3f6c0e9`. Verify the old homepage, text résumé and stable PDF after the managed deployment succeeds. Allow for cached responses.

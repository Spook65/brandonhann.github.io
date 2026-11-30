# Adding photographs to Memories

The current gallery is empty. Its layout, controls, and empty state are already in place.

1. Confirm permission to publish the photo and obtain consent from identifiable people where needed. Check the image itself for faces, badges, addresses, screens, and other details that need to be removed or approved.
2. Export a public copy without GPS, camera identifiers, timestamps, embedded thumbnails, or other EXIF, XMP, and IPTC metadata. Check the exported file, including any remaining metadata, before adding it here. Keep originals private.
3. Use a simple relative filename under `assets/memories/`. Add a button inside `#gallery-grid` in `index.html` with descriptive alt text and a caption that is safe to publish.

```html
<button class="gallery-item shape-standard" type="button">
  <img src="assets/memories/reef-walk.webp" alt="Describe what the approved photograph shows" loading="lazy">
  <span class="gallery-caption">Approved public caption</span>
</button>
```

Reload on localhost and check the Memories route, keyboard opening and closing, lightbox text, and mobile layout. The gallery activates when photographs are present.

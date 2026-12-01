# Midnight Reef media provenance

## Owner confirmation and release scope

The portfolio owner confirms that ChatGPT supplied the underwater artwork and radio tracks listed below during Midnight Reef development. The owner did not personally download or import third-party artwork or music for those assets. The owner approves this portfolio’s content, the public résumé, the Memories photograph, and homepage indexing. This approval covers publication in this portfolio.

Historical conversation records identified by the owner describe original programmatic music composition and local export in V15.6, and newly created underwater illustrations in V14. The V15.17 source archive documents the later integration of scenery crops. The conversation history describes creation. The archive comparisons identify the resulting files carried forward into V15.29.

## Audio

The V15.17 source lists the three tracks under their original filenames. Their full SHA-256 hashes match the public release assets and the audio embedded in the V15.21, V15.23, V15.23.1, V15.24, and V15.24.1 standalone exports. The V15.27 staging ZIP contains the same audio bytes. The MP3 encoder tag is `Lavf61.7.103`. The reviewed archive contains serving and export tools. Original synthesis code, stems, and export logs were unavailable for independent review.

| Public file | V15.17 source | Track |
| --- | --- | --- |
| `assets/audio/7c8dbd891d49bf05.mp3` | `track-01.mp3` | Moonlit Departure · 49.50 s |
| `assets/audio/985f27829a2bf4b8.mp3` | `track-02.mp3` | Blue Hour Signals · 54.83 s |
| `assets/audio/9a8af56ed4d95196.mp3` | `track-03.mp3` | Little Lanterns · 42.35 s |

## Artwork

The V15.17 README identifies the three `v1517-*` scene fragments as crops of the owner-approved Portfolio illustration and describes the other raster scene art as existing assets. Each listed V15.17 file matches the corresponding public asset, the V15.27 staging ZIP, and the later standalone exports by full SHA-256. The filename prefixes in the audio and artwork tables are the first 16 digits of those hashes.

| Public file | V15.17 source |
| --- | --- |
| `assets/artwork/331bd879df189d46.webp` | `reef-desktop.webp` |
| `assets/artwork/5df2cca1de8314b8.webp` | `reef-mobile.webp` |
| `assets/artwork/5b14eac36a09c8e9.png` | `boat-glow-desktop.png` |
| `assets/artwork/ad90c38440fa58f3.png` | `boat-glow-mobile.png` |
| `assets/artwork/3a8d1ca5ceb92f6f.webp` | `v1517-reef-left.webp` |
| `assets/artwork/5385f3fa71749297.webp` | `v1517-reef-right.webp` |
| `assets/artwork/e9191ff1a7ce6f54.webp` | `v1517-surface.webp` |

The project’s visual development cited **Dave the Diver**, **Jay Katariya**, and **Pokémon** as design references. Those references carry no documented permissions from the respective creators or rightsholders. Complete generation prompts, source inputs, and original outputs were unavailable for comparison. The available record leaves third-party material and possible similarities unverified.

## OpenAI terms

For individual ChatGPT use covered by OpenAI’s Terms of Use effective January 1, 2026, the *Content* section says the user owns the output as between the user and OpenAI, to the extent allowed by law. OpenAI assigns any rights it holds in that output. The assignment excludes other users’ output and Third Party Output, and the terms note that similar output may be generated for others. The terms also put responsibility for the content and rights to any inputs on the user. [OpenAI Terms of Use](https://openai.com/policies/row-terms-of-use/)

The terms and owner confirmation document the basis for this portfolio’s use of the supplied assets. The original generation records leave the third-party questions above unresolved. No independent media license or blanket permission for reuse or redistribution is granted by this record.

## Other public assets

- The shark-fin cursor SVG is project artwork derived in V15.28 from the existing inline fin geometry. V15.29 reuses that exact SVG.
- The owner-approved photograph at `assets/memories/calhacks-2026.jpg` and the cleaned PDF at `assets/resume/Brandon-Hann-Resume.pdf` match the approved V15.28 backup byte for byte.
- V15.29 regenerated the badge QR offline from `https://github.com/Spook65` using ReportLab’s version 2, error-correction M encoder and Pillow. macOS Vision independently decoded the same public URL. The file is `assets/artwork/16b40f4d5c60c54f.png` and its SHA-256 is `16b40f4d5c60c54f12fbba16298c766adb55343882bcf7827882e0de784fd31a`.
- The release retains static files from the existing public `release/v2-pages` tree for cached pages and existing asset URLs. These files retain their original bytes and included font notices. The ChatGPT provenance above covers the listed Midnight Reef assets.

## V15.30 profile icons and reader controls

The footer’s official icons are secondary identifiers for the owner’s own personal-profile links. GitHub explicitly permits using the Invertocat in a social link to a profile. Its guidance calls for unmodified artwork, approved colors, clear space, sufficient contrast, and placement that avoids implying affiliation or endorsement. The supplied clear-space SVGs are served unchanged. [GitHub logo guidance](https://brand.github.com/foundations/logo)

LinkedIn permits members to use the [in] icon as a hyperlink to their LinkedIn profile. The approved black and white PNGs retain their proportions and registered-mark detail. Each sits in a separate icon slot with padding before the label. The artwork stays separate from the portfolio identity and follows the brand’s color and endorsement restrictions. [LinkedIn icon guidance](https://brand.linkedin.com/in-logo) · [LinkedIn downloads](https://brand.linkedin.com/downloads)

Package downloads used for the byte-identical files below. [GitHub Logos ZIP](https://brand.github.com/GitHub_Logos.zip) · [LinkedIn [in] ZIP](https://content.linkedin.com/content/dam/me/business/en-us/amp/xbu/linkedin-revised-brand-guidelines/logos/in-logo.zip)

| Local file | Package member | SHA-256 |
| --- | --- | --- |
| `assets/brand/github-black-b5e2f4b3f953f075.svg` | `GitHub_Invertocat_Black_Clearspace.svg` | `b5e2f4b3f953f075de7016faa952d6ce3ec7492aa7b32408505ec25857962d89` |
| `assets/brand/github-white-ed102562e49ca3ea.svg` | `GitHub_Invertocat_White_Clearspace.svg` | `ed102562e49ca3ea6e7d79ea10d54360dbecc5beb33de6a60fa578b6c0fac803` |
| `assets/brand/linkedin-black-b80ab65537aad1b5.png` | `InBug-Black.png` | `b80ab65537aad1b5013da98fe82d1c36c1bb4ca896fe7829a880cc5f307693ca` |
| `assets/brand/linkedin-white-ed22a5ab46c171e3.png` | `InBug-White.png` | `ed22a5ab46c171e3449708ff34923de7298da00ac204c7f85444db05bf888791` |

The navigation, document, toolkit, and leadership symbols are original Midnight Reef interface artwork. The local sprite is `assets/artwork/utility-icons-324ea487547c62f8.svg` and its SHA-256 is `324ea487547c62f8cf5034a8ec27f6afd57867a6c23dae99e5cc0ed9c1cd24f8`. No additional organization or technology marks were added.

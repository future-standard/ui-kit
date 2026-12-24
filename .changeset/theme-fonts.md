---
'@future-standard-ui/theme': minor
---

**Theme fonts.** The UI font is Noto Sans, and Noto Sans JP wherever the page, or a part of it, is
Japanese (`lang="ja"`); Japanese text in an English page also gets Noto Sans JP. Monorale is
gone. Lato stays for numbers and data. The fonts are now their own import,
`@future-standard-ui/theme/fonts.css`, which a product adds if it wants the kit's fonts: the
theme's main stylesheet no longer carries them (3.4 MB down to 29 KB). Noto Sans and Noto Sans JP
come from Fontsource, split into character ranges that the browser downloads only as a page
needs them.

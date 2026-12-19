# Gallery fix checklist

Checked locally (`python3 -m http.server`) in the built-in browser at 1440x900 and 375x812.

## Style kept as before
- [x] Black background, Courier New, white uppercase nav text
- [x] Auto-typing nav (typed.js), in this order: today's date on the left, then "by nassir", "download for free" and "Enjoy" on the right, then "wallpaper gallery" in the centre last
- [x] Phones: "wallpaper gallery" across the top, date and right-side text on the row below
- [x] Glitch "Loading..." screen shows for at least 1.8 s, then hides once the first wallpapers load (4 s at most)
- [x] Rounded cards with the round blurred download button and "Download" tooltip
- [x] Category chips (All, Art, Anime, Heroes, Games, Space, Nature, Abstract, Urban) in the same black and white monospace style; they scroll sideways on phones
- [x] Preview arrows and swipes stay inside the chosen category
- [x] No titles, captions or footer text on the page

## 1. Broken or messy code
- [x] Removed the `smooothy` slider (endless animation loop, console spam every 50 ms while waiting)
- [x] Removed the `confirm()` popup before downloads
- [x] Replaced the missing `/vite.svg` favicon (404 on GitHub Pages) with `favicon.svg`
- [x] Removed the unused Vite scaffold: `src/`, `public/`, `package.json`, `package-lock.json`
- [x] Fixed malformed card markup by building cards from `js/wallpapers.js`
- [x] Removed 4 duplicate cards (90 cards became 86 unique wallpapers)
- [x] HEIC wallpaper now shows in every browser and downloads as JPG
- [x] Removed `user-scalable=no` so the page can be zoomed
- [x] No console messages and no failed requests

## 2. Responsive layout
- [x] 2 columns on phones, 3 from 640px, 4 from 1024px, 5 from 1440px
- [x] No horizontal overflow at 375px or 1440px
- [x] Preview fills the screen on every size

## 3. Scrolling (mouse, trackpad, touch)
- [x] Removed `overflow: hidden` on `html, body` and the fixed full-height slider
- [x] Removed the slider's wheel and touch takeover; page scroll is fully native
- [x] No scroll listeners; card fade-in uses IntersectionObserver
- [x] Preview swipe uses passive listeners with `touch-action: pan-y pinch-zoom`
- [x] Page scroll is locked only while the preview is open

## 4. Alt text
- [x] All 86 images have a unique short `alt` (no "kanye"); no `title` tooltips on the page
- [x] Each download button is labelled "Download <name>" and saves as `wallpaper-<name>.jpg`

## 5. Download on every wallpaper
- [x] 86 of 86 cards show the download button, plus one in the preview
- [x] All 86 download URLs return 200 with `Content-Disposition: attachment` (Cloudinary `fl_attachment`)

## 6. Motion and accessibility
- [x] Small motion only: cards fade up, images fade in, hover lift and zoom, button press
- [x] `prefers-reduced-motion` turns off the glitch, fades and typing (the date, "Enjoy" and "wallpaper gallery" show straight away)
- [x] Esc closes the preview, arrow keys browse, focus returns to the card

## Not changed
- `docs/` (52 local JPGs and a Jekyll `_config.yml`) is not used by the live site. Left as is.

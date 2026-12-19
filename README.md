# wpgallery.github.io

A wallpaper gallery I made. Plain HTML, CSS and JavaScript with no build step.

Live: https://naspc.github.io/wpgallery.github.io/

## Files

- `index.html`: page shell
- `style.css`: all styles
- `js/wallpapers.js`: the wallpaper list (Cloudinary path, alt text, category)
- `js/main.js`: grid, categories, download buttons, preview, loader and auto-typing nav

## Adding a wallpaper

Upload it to Cloudinary, then add a line to `js/wallpapers.js`:

```js
{"path": "v1738257922/WP53_etlgnl.jpg", "title": "Short Unique Name", "tag": "art"},
```

`path` is everything after `/image/upload/` in the Cloudinary URL. `title` is the image's alt text and download file name; it is not shown on the page. Tags: art, anime, heroes, games, space, nature, abstract, urban.
Downloads use Cloudinary's `fl_attachment` flag, so every image downloads full size with a readable file name.

## Preview locally

```bash
python3 -m http.server 8000
```

# abakada.us

The website for Abakada, an Early Intervention agency in New York City. It is a plain static site served by GitHub Pages: `index.html`, `css/site.css`, and a little JavaScript for the artwork.

## Trying different artwork

1. Open the site with `?studio` at the end of the address, e.g. `https://abakada.us/?studio`.
2. In the **Artwork studio** panel, pick a spot on the page and click a drawing. Change the style (one colour, original colours, pencil), strength, size and turn. **Shuffle everything** and **Use this artwork everywhere** help you compare quickly.
3. When you like it, press **Copy settings** and paste the result over everything in `art/config.js`. Commit and push to publish.

Your experiments are saved only in your browser until you do step 3; visitors never see the studio. Close it with the × button (or visit `?studio=off`).

## Adding new artwork

1. Photograph the drawing flat, in even light, filling the frame with the paper.
2. Save it in `artwork/originals/` with a descriptive name, e.g. `dinosaur-parade.jpg` (the name becomes its label in the studio).
3. Run:

   ```
   pip install pillow numpy
   python3 tools/prepare_art.py
   ```

   This removes the paper and writes transparent cutouts to `art/`, plus `art/manifest.js`. Commit the results.

Drawings on plain white or light paper work best. Strong colour casts or shadows (like the orange glow in `kite-day.jpg`) can stay in the cutout; retake those photos in daylight if they show.

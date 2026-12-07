// Which artwork appears where on the site.
//
// The easiest way to change this file: open the site with ?studio at the end
// of the address (https://abakada.us/?studio), try artwork in the studio panel,
// then press "Copy settings" and paste the result over everything below.
//
// art:     an artwork id from art/manifest.js, or null for nothing
// mode:    "stamp"  one flat colour (uses tint)
//          "color"  the child's original colours
//          "pencil" grey, like a pencil sketch
// tint:    green | ink | sage | marigold | coral | mint | paper
// opacity: 0 (invisible) to 1
// size:    100 = normal size for that spot
// rotate:  degrees, e.g. -8
// flip:    true mirrors the artwork left to right
window.ABAKADA_ART_CONFIG = {
  "hero": { "art": "rainbow", "mode": "stamp", "tint": "green", "opacity": 0.07, "size": 100, "rotate": -6, "flip": false },
  "block-a": { "art": "brushstrokes", "mode": "stamp", "tint": "ink", "opacity": 0.13, "size": 100, "rotate": 0, "flip": false },
  "block-ba": { "art": "rainbow", "mode": "stamp", "tint": "paper", "opacity": 0.35, "size": 100, "rotate": 0, "flip": false },
  "block-ka": { "art": "blue-wave", "mode": "stamp", "tint": "ink", "opacity": 0.14, "size": 100, "rotate": 0, "flip": false },
  "block-da": { "art": "two-flowers", "mode": "stamp", "tint": "ink", "opacity": 0.2, "size": 100, "rotate": 0, "flip": false },
  "icon-families": { "art": "two-flowers", "mode": "stamp", "tint": "coral", "opacity": 1, "size": 100, "rotate": 0, "flip": false },
  "icon-coordinators": { "art": "rainbow", "mode": "stamp", "tint": "green", "opacity": 1, "size": 100, "rotate": 0, "flip": false },
  "icon-providers": { "art": "brushstrokes", "mode": "stamp", "tint": "marigold", "opacity": 1, "size": 100, "rotate": 0, "flip": false },
  "steps": { "art": "two-flowers", "mode": "pencil", "tint": "green", "opacity": 0.1, "size": 100, "rotate": 8, "flip": false },
  "services": { "art": "blue-wave", "mode": "stamp", "tint": "sage", "opacity": 0.13, "size": 100, "rotate": 0, "flip": true },
  "join": { "art": "brushstrokes", "mode": "color", "tint": "green", "opacity": 0.12, "size": 100, "rotate": -4, "flip": false },
  "contact": { "art": "rainbow", "mode": "stamp", "tint": "mint", "opacity": 0.07, "size": 100, "rotate": 4, "flip": false },
  "footer": { "art": "rainbow", "mode": "color", "tint": "green", "opacity": 0.9, "size": 100, "rotate": 0, "flip": false }
};

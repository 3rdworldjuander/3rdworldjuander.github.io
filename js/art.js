/* Places the children's artwork into every [data-slot] on the page.
 *
 * Settings come from art/config.js. With ?studio in the address the
 * Artwork studio opens (js/studio.js) so you can try other combinations;
 * nothing a visitor sees changes until config.js itself is updated.
 */
(function () {
  "use strict";

  var TINTS = {
    green: "#235b49", ink: "#162f29", sage: "#81a994", marigold: "#edb353",
    coral: "#eb8f77", mint: "#edf5e8", paper: "#fffdf8"
  };
  var DRAFT_KEY = "abakada-art-draft";
  var STUDIO_KEY = "abakada-studio";

  var artwork = window.ABAKADA_ARTWORK || [];
  var saved = window.ABAKADA_ART_CONFIG || {};
  var byId = {};
  artwork.forEach(function (a) { byId[a.id] = a; });

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function slotSettings(config, name) {
    var s = config[name] || {};
    return {
      art: s.art === undefined ? null : s.art,
      mode: s.mode || "stamp",
      tint: s.tint || "green",
      opacity: typeof s.opacity === "number" ? s.opacity : 0.1,
      size: typeof s.size === "number" ? s.size : 100,
      rotate: s.rotate || 0,
      flip: !!s.flip
    };
  }

  function paint(el, s) {
    var piece = s.art && byId[s.art];
    if (!piece) { el.dataset.mode = "off"; return; }
    var url = new URL(piece.src, document.baseURI).href;
    el.dataset.mode = s.mode;
    el.style.setProperty("--img", 'url("' + url + '")');
    el.style.setProperty("--tint", TINTS[s.tint] || s.tint);
    el.style.setProperty("--o", s.opacity);
    el.style.setProperty("--s", s.size / 100);
    el.style.setProperty("--r", s.rotate + "deg");
    el.style.setProperty("--fx", s.flip ? -1 : 1);
  }

  function apply(config) {
    document.querySelectorAll("[data-slot]").forEach(function (el) {
      paint(el, slotSettings(config, el.dataset.slot));
    });
  }

  var params = new URLSearchParams(location.search);
  if (params.has("studio")) localStorage.setItem(STUDIO_KEY, "1");
  if (params.get("studio") === "off") localStorage.removeItem(STUDIO_KEY);
  var studioOn = localStorage.getItem(STUDIO_KEY) === "1";

  var config = clone(saved);
  if (studioOn) {
    try {
      var draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (draft) config = draft;
    } catch (e) { /* ignore a broken draft */ }
  }
  apply(config);

  window.AbakadaArt = {
    artwork: artwork, saved: saved, tints: TINTS, config: config,
    slotSettings: slotSettings, apply: apply, clone: clone,
    DRAFT_KEY: DRAFT_KEY, STUDIO_KEY: STUDIO_KEY
  };

  if (studioOn) {
    var s = document.createElement("script");
    s.src = "js/studio.js";
    document.body.appendChild(s);
  }
})();

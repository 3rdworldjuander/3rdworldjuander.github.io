/* Artwork studio: try different children's artwork in every spot on the page.
 * Opens with ?studio in the address and stays on in this browser until
 * closed. Changes are a private draft until "Copy settings" is pasted
 * into art/config.js and published.
 */
(function () {
  "use strict";
  var A = window.AbakadaArt;
  if (!A) return;

  var LABELS = {
    "hero": "Hero background",
    "block-a": "Letter block: a",
    "block-ba": "Letter block: ba",
    "block-ka": "Letter block: ka",
    "block-da": "Letter block: da",
    "icon-families": "Icon: families",
    "icon-coordinators": "Icon: service coordinators",
    "icon-providers": "Icon: providers",
    "steps": "How Early Intervention works",
    "services": "Find the right support",
    "join": "Work with Abakada",
    "contact": "Get in touch",
    "footer": "Footer credit"
  };
  var MODES = [
    ["stamp", "One colour"],
    ["color", "Original colours"],
    ["pencil", "Pencil"]
  ];
  var HEADER = [
    "// Which artwork appears where on the site.",
    "//",
    "// The easiest way to change this file: open the site with ?studio at the end",
    "// of the address (https://abakada.us/?studio), try artwork in the studio panel,",
    "// then press \"Copy settings\" and paste the result over everything below.",
    "//",
    "// art:     an artwork id from art/manifest.js, or null for nothing",
    "// mode:    \"stamp\"  one flat colour (uses tint)",
    "//          \"color\"  the child's original colours",
    "//          \"pencil\" grey, like a pencil sketch",
    "// tint:    green | ink | sage | marigold | coral | mint | paper",
    "// opacity: 0 (invisible) to 1",
    "// size:    100 = normal size for that spot",
    "// rotate:  degrees, e.g. -8",
    "// flip:    true mirrors the artwork left to right"
  ].join("\n");

  var slots = [];
  document.querySelectorAll("[data-slot]").forEach(function (el) {
    if (slots.indexOf(el.dataset.slot) < 0) slots.push(el.dataset.slot);
  });

  var config = A.clone(A.config);
  slots.forEach(function (n) { config[n] = A.slotSettings(config, n); });
  var current = slots[0];

  /* ---------- styles ---------- */
  var css = document.createElement("style");
  css.textContent = [
    ".studio{position:fixed;z-index:1000;right:16px;bottom:16px;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - 32px);display:flex;flex-direction:column;background:#fffdf8;color:#162f29;border:1px solid #c9d8c8;border-radius:16px;box-shadow:0 18px 50px rgb(22 47 41/.22);font:15px/1.45 'Atkinson Hyperlegible',system-ui,sans-serif}",
    ".studio *{box-sizing:border-box}",
    ".studio-top{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #e3ebe1}",
    ".studio-top h2{font:1.15rem/1 'Young Serif',Georgia,serif;margin:0;flex:1;letter-spacing:0}",
    ".studio button{font:inherit;color:inherit;cursor:pointer}",
    ".studio-x{border:0;background:none;padding:4px 8px;border-radius:8px;font-size:1.2rem!important;line-height:1}",
    ".studio-x:hover{background:#edf5e8}",
    ".studio-body{overflow:auto;padding:14px;display:grid;gap:16px}",
    ".studio.min .studio-body,.studio.min .studio-foot{display:none}",
    ".studio-note{margin:0;font-size:.85rem;color:#235b49;background:#edf5e8;border-radius:10px;padding:8px 10px}",
    ".studio-note.dirty{background:#fbead9;color:#7a3315}",
    ".studio label,.studio .lbl{display:block;font-weight:700;font-size:.85rem;margin-bottom:6px}",
    ".studio-slot{display:flex;gap:6px}",
    ".studio select{flex:1;font:inherit;padding:7px 8px;border-radius:9px;border:1px solid #c9d8c8;background:#fff;min-width:0}",
    ".studio-step{border:1px solid #c9d8c8;background:#fff;border-radius:9px;width:36px}",
    ".studio-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}",
    ".studio-thumb{aspect-ratio:1;border:1.5px solid #e3ebe1;border-radius:10px;background:#fff center/80% no-repeat;padding:0;position:relative}",
    ".studio-thumb[aria-pressed=true]{border-color:#235b49;box-shadow:0 0 0 2px #235b49}",
    ".studio-thumb.none{font-size:.75rem;color:#5a6f66;background:repeating-linear-gradient(45deg,#fff 0 6px,#f3f6ed 6px 12px)}",
    ".studio-seg{display:flex;border:1px solid #c9d8c8;border-radius:10px;overflow:hidden}",
    ".studio-seg button{flex:1;border:0;background:#fff;padding:7px 4px;font-size:.85rem}",
    ".studio-seg button+button{border-left:1px solid #c9d8c8}",
    ".studio-seg button[aria-pressed=true]{background:#235b49;color:#fff}",
    ".studio-tints{display:flex;gap:8px;flex-wrap:wrap}",
    ".studio-tint{width:28px;height:28px;border-radius:50%;border:1px solid rgb(0 0 0/.18);padding:0}",
    ".studio-tint[aria-pressed=true]{box-shadow:0 0 0 2px #fffdf8,0 0 0 4px #162f29}",
    ".studio-range{display:grid;grid-template-columns:72px 1fr 44px;align-items:center;gap:8px;font-size:.85rem}",
    ".studio-range span{font-weight:700}",
    ".studio-range output{text-align:right;font-variant-numeric:tabular-nums}",
    ".studio input[type=range]{width:100%;accent-color:#235b49}",
    ".studio-check{display:flex!important;align-items:center;gap:8px;font-weight:400!important;font-size:.9rem!important;margin:0!important}",
    ".studio-row{display:flex;gap:6px;flex-wrap:wrap}",
    ".studio-btn{border:1px solid #c9d8c8;background:#fff;border-radius:999px;padding:6px 12px;font-size:.85rem!important}",
    ".studio-btn:hover{border-color:#235b49}",
    ".studio-btn.main{background:#235b49;border-color:#235b49;color:#fff;font-weight:700}",
    ".studio-foot{display:flex;gap:6px;padding:12px 14px;border-top:1px solid #e3ebe1;flex-wrap:wrap}",
    ".studio-foot .main{flex:1}",
    ".studio textarea{width:100%;height:140px;font:12px/1.4 ui-monospace,monospace;border-radius:9px;border:1px solid #c9d8c8;padding:8px}",
    ".studio-focus{position:fixed;z-index:999;pointer-events:none;border:2px dashed #a63c1e;border-radius:10px;transition:opacity .3s}",
    "@media (max-width:600px){.studio{right:8px;bottom:8px;width:calc(100vw - 16px);max-height:62vh}}"
  ].join("\n");
  document.head.appendChild(css);

  /* ---------- markup ---------- */
  var panel = document.createElement("aside");
  panel.className = "studio";
  panel.setAttribute("aria-label", "Artwork studio");
  panel.innerHTML =
    '<div class="studio-top"><h2>Artwork studio</h2>' +
    '<button class="studio-x" data-act="min" aria-label="Minimise studio" title="Minimise">–</button>' +
    '<button class="studio-x" data-act="close" aria-label="Close studio" title="Close studio">×</button></div>' +
    '<div class="studio-body">' +
      '<p class="studio-note" data-ref="note"></p>' +
      '<div><label for="studio-slot">Spot on the page</label><div class="studio-slot">' +
        '<button class="studio-step" data-act="prev" aria-label="Previous spot">‹</button>' +
        '<select id="studio-slot" data-ref="slot"></select>' +
        '<button class="studio-step" data-act="next" aria-label="Next spot">›</button></div></div>' +
      '<div><span class="lbl">Artwork</span><div class="studio-grid" data-ref="grid"></div></div>' +
      '<div><span class="lbl">Style</span><div class="studio-seg" data-ref="modes"></div></div>' +
      '<div data-ref="tintWrap"><span class="lbl">Colour</span><div class="studio-tints" data-ref="tints"></div></div>' +
      '<div style="display:grid;gap:8px">' +
        range("opacity", "Strength", 0, 100, 1) +
        range("size", "Size", 40, 220, 5) +
        range("rotate", "Turn", -45, 45, 1) +
        '<label class="studio-check"><input type="checkbox" data-ref="flip"> Mirror left to right</label>' +
      '</div>' +
      '<div><span class="lbl">Try quickly</span><div class="studio-row">' +
        '<button class="studio-btn" data-act="shuffle-one">Shuffle this spot</button>' +
        '<button class="studio-btn" data-act="shuffle-all">Shuffle everything</button>' +
        '<button class="studio-btn" data-act="everywhere">Use this artwork everywhere</button>' +
      '</div></div>' +
      '<div data-ref="out" hidden><label for="studio-out">Paste this into art/config.js</label><textarea id="studio-out" readonly></textarea></div>' +
    '</div>' +
    '<div class="studio-foot">' +
      '<button class="studio-btn main" data-act="copy">Copy settings</button>' +
      '<button class="studio-btn" data-act="reset">Back to published</button>' +
    '</div>';
  document.body.appendChild(panel);

  var focusBox = document.createElement("div");
  focusBox.className = "studio-focus";
  focusBox.style.opacity = "0";
  document.body.appendChild(focusBox);

  function range(key, label, min, max, step) {
    return '<div class="studio-range"><span>' + label + '</span>' +
      '<input type="range" data-key="' + key + '" min="' + min + '" max="' + max + '" step="' + step + '" aria-label="' + label + '">' +
      '<output data-out="' + key + '"></output></div>';
  }
  function ref(n) { return panel.querySelector('[data-ref="' + n + '"]'); }

  /* slot select */
  slots.forEach(function (n) {
    var o = document.createElement("option");
    o.value = n; o.textContent = LABELS[n] || n;
    ref("slot").appendChild(o);
  });

  /* artwork grid */
  var none = document.createElement("button");
  none.className = "studio-thumb none"; none.dataset.art = ""; none.textContent = "None";
  ref("grid").appendChild(none);
  A.artwork.forEach(function (a) {
    var b = document.createElement("button");
    b.className = "studio-thumb";
    b.dataset.art = a.id;
    b.title = a.title;
    b.setAttribute("aria-label", a.title);
    b.style.backgroundImage = 'url("' + a.thumb + '")';
    ref("grid").appendChild(b);
  });

  MODES.forEach(function (m) {
    var b = document.createElement("button");
    b.dataset.mode = m[0]; b.textContent = m[1];
    ref("modes").appendChild(b);
  });
  Object.keys(A.tints).forEach(function (t) {
    var b = document.createElement("button");
    b.className = "studio-tint"; b.dataset.tint = t;
    b.style.background = A.tints[t];
    b.title = t; b.setAttribute("aria-label", t);
    ref("tints").appendChild(b);
  });

  /* ---------- state ---------- */
  function isDirty() {
    return slots.some(function (n) {
      return JSON.stringify(config[n]) !== JSON.stringify(A.slotSettings(A.saved, n));
    });
  }

  function commit() {
    A.apply(config);
    localStorage.setItem(A.DRAFT_KEY, JSON.stringify(config));
    render();
  }

  function render() {
    var s = config[current];
    ref("slot").value = current;
    panel.querySelectorAll(".studio-thumb").forEach(function (b) {
      b.setAttribute("aria-pressed", String((s.art || "") === b.dataset.art));
    });
    panel.querySelectorAll("[data-mode]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(s.mode === b.dataset.mode));
    });
    panel.querySelectorAll("[data-tint]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(s.tint === b.dataset.tint));
    });
    ref("tintWrap").hidden = s.mode !== "stamp";
    setRange("opacity", Math.round(s.opacity * 100), Math.round(s.opacity * 100) + "%");
    setRange("size", s.size, s.size + "%");
    setRange("rotate", s.rotate, s.rotate + "°");
    ref("flip").checked = s.flip;

    var dirty = isDirty();
    var note = ref("note");
    note.classList.toggle("dirty", dirty);
    note.textContent = dirty
      ? "Draft in this browser only. Visitors still see the published artwork until you copy these settings into art/config.js."
      : "Showing the published artwork. Pick a spot and try something new.";
  }
  function setRange(key, v, label) {
    panel.querySelector('[data-key="' + key + '"]').value = v;
    panel.querySelector('[data-out="' + key + '"]').textContent = label;
  }

  function select(name, scroll) {
    current = name;
    render();
    if (scroll) {
      var el = document.querySelector('[data-slot="' + name + '"]');
      var target = el.closest("section, footer, figure") || el;
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    showFocus();
  }

  var focusTimer;
  function showFocus() {
    clearTimeout(focusTimer);
    focusBox.style.opacity = "1";
    focusTimer = setTimeout(function () { focusBox.style.opacity = "0"; }, 2600);
  }
  function trackFocus() {
    var el = document.querySelector('[data-slot="' + current + '"]');
    if (el) {
      var host = el.parentElement;
      var r = el.getBoundingClientRect();
      var h = host.getBoundingClientRect();
      // Clip to the section the artwork lives in, as the page does.
      var l = Math.max(r.left, h.left), t = Math.max(r.top, h.top);
      var rr = Math.min(r.right, h.right), b = Math.min(r.bottom, h.bottom);
      focusBox.style.left = l + "px"; focusBox.style.top = t + "px";
      focusBox.style.width = Math.max(rr - l, 0) + "px";
      focusBox.style.height = Math.max(b - t, 0) + "px";
    }
    requestAnimationFrame(trackFocus);
  }
  requestAnimationFrame(trackFocus);

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function shuffle(name) {
    var s = config[name];
    var others = A.artwork.filter(function (a) { return a.id !== s.art; });
    s.art = pick(others.length ? others : A.artwork).id;
    s.rotate = Math.round((Math.random() - 0.5) * 16);
    s.flip = Math.random() < 0.3;
  }

  function settingsText() {
    var lines = slots.map(function (n) {
      return "  " + JSON.stringify(n) + ": " + JSON.stringify(config[n]).replace(/,"/g, ', "').replace(/":/g, '": ').replace(/^\{/, "{ ").replace(/\}$/, " }");
    });
    return HEADER + "\nwindow.ABAKADA_ART_CONFIG = {\n" + lines.join(",\n") + "\n};\n";
  }

  /* ---------- events ---------- */
  ref("slot").addEventListener("change", function (e) { select(e.target.value, true); });

  panel.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var s = config[current];
    if (b.classList.contains("studio-thumb")) { s.art = b.dataset.art || null; commit(); showFocus(); return; }
    if (b.dataset.mode) { s.mode = b.dataset.mode; commit(); return; }
    if (b.dataset.tint) { s.tint = b.dataset.tint; commit(); return; }
    var i = slots.indexOf(current);
    switch (b.dataset.act) {
      case "prev": select(slots[(i - 1 + slots.length) % slots.length], true); break;
      case "next": select(slots[(i + 1) % slots.length], true); break;
      case "shuffle-one": shuffle(current); commit(); showFocus(); break;
      case "shuffle-all": slots.forEach(shuffle); commit(); break;
      case "everywhere":
        if (s.art) slots.forEach(function (n) { config[n].art = s.art; });
        commit();
        break;
      case "reset":
        slots.forEach(function (n) { config[n] = A.slotSettings(A.saved, n); });
        localStorage.removeItem(A.DRAFT_KEY);
        A.apply(config); render();
        break;
      case "copy":
        var text = settingsText();
        var out = ref("out");
        out.hidden = false;
        out.querySelector("textarea").value = text;
        var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy settings"; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { out.querySelector("textarea").select(); });
        else out.querySelector("textarea").select();
        break;
      case "min":
        panel.classList.toggle("min");
        b.textContent = panel.classList.contains("min") ? "+" : "–";
        b.setAttribute("aria-label", panel.classList.contains("min") ? "Expand studio" : "Minimise studio");
        break;
      case "close":
        localStorage.removeItem(A.STUDIO_KEY);
        panel.remove(); focusBox.remove();
        break;
    }
  });

  panel.addEventListener("input", function (e) {
    var s = config[current];
    var key = e.target.dataset.key;
    if (key === "opacity") s.opacity = Number(e.target.value) / 100;
    else if (key === "size") s.size = Number(e.target.value);
    else if (key === "rotate") s.rotate = Number(e.target.value);
    else if (e.target === ref("flip")) s.flip = e.target.checked;
    else return;
    commit();
  });

  render();
})();

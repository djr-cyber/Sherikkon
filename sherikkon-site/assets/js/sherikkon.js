/* @ds-bundle: {"format":4,"namespace":"Sherikkon","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Link"},{"name":"Badge"},{"name":"TextField"},{"name":"Select"},{"name":"Checkbox"},{"name":"Switch"},{"name":"SegmentedControl"},{"name":"Tabs"},{"name":"Accordion"},{"name":"Alert"},{"name":"Toast"},{"name":"Tooltip"},{"name":"Modal"},{"name":"Tile"},{"name":"Avatar"},{"name":"Steps"},{"name":"Stat"},{"name":"Carousel"},{"name":"Navigation"},{"name":"LanguageSwitch"},{"name":"Breadcrumbs"}]} */
/* Sherikkon Design System — поведение компонентов. Чистый JS, без зависимостей.
   Подключение: файл sherikkon.js тегом script, затем Sherikkon.init(document). */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function all(root, sel) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Табы и сегмент-контрол: [role=tablist] > [role=tab][aria-controls] */
  function tabs(root) {
    all(root, "[role=tablist]").forEach(function (list) {
      if (list.__sk) return; list.__sk = 1;
      var items = all(list, "[role=tab]");
      function select(btn, focus) {
        items.forEach(function (b) {
          var on = b === btn;
          b.setAttribute("aria-selected", on ? "true" : "false");
          b.tabIndex = on ? 0 : -1;
          var p = document.getElementById(b.getAttribute("aria-controls"));
          if (p) p.hidden = !on;
        });
        if (focus) btn.focus();
        list.dispatchEvent(new CustomEvent("sk:change", { detail: { index: items.indexOf(btn) } }));
      }
      items.forEach(function (b, i) {
        b.tabIndex = b.getAttribute("aria-selected") === "true" ? 0 : -1;
        b.addEventListener("click", function () { if (!b.disabled) select(b); });
        b.addEventListener("keydown", function (e) {
          var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (e.key === "Home") { e.preventDefault(); select(items[0], true); return; }
          if (e.key === "End") { e.preventDefault(); select(items[items.length - 1], true); return; }
          if (!d) return; e.preventDefault();
          var j = i; do { j = (j + d + items.length) % items.length; } while (items[j].disabled && j !== i);
          select(items[j], true);
        });
      });
    });
  }

  /* Аккордеон: .sk-accordion[data-single] > .sk-accordion__head[aria-controls] */
  function accordion(root) {
    all(root, ".sk-accordion").forEach(function (acc) {
      if (acc.__sk) return; acc.__sk = 1;
      var single = acc.hasAttribute("data-single");
      var heads = all(acc, ".sk-accordion__head");
      function set(h, open) {
        h.setAttribute("aria-expanded", open ? "true" : "false");
        var p = document.getElementById(h.getAttribute("aria-controls"));
        if (p) p.classList.toggle("is-open", open);
      }
      heads.forEach(function (h) {
        set(h, h.getAttribute("aria-expanded") === "true");
        h.addEventListener("click", function () {
          var open = h.getAttribute("aria-expanded") !== "true";
          if (single && open) heads.forEach(function (o) { if (o !== h) set(o, false); });
          set(h, open);
        });
      });
    });
  }

  /* Модальное окно: [data-sk-open="id"], .sk-modal#id, [data-sk-close] */
  var lastFocus = null;
  function openModal(id) {
    var m = document.getElementById(id); if (!m) return;
    lastFocus = document.activeElement;
    m.classList.add("is-open"); m.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var f = m.querySelector("[data-sk-autofocus], .sk-modal__close, button, a, input");
    if (f) setTimeout(function () { f.focus(); }, 30);
  }
  function closeModal(m) {
    m.classList.remove("is-open"); m.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  function modal(root) {
    if (document.__skModal) return; document.__skModal = 1;
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-sk-open]");
      if (o) { e.preventDefault(); openModal(o.getAttribute("data-sk-open")); return; }
      var m = e.target.closest(".sk-modal.is-open");
      if (m && (e.target === m || e.target.closest("[data-sk-close]"))) closeModal(m);
    });
    document.addEventListener("keydown", function (e) {
      var m = document.querySelector(".sk-modal.is-open");
      if (!m) return;
      if (e.key === "Escape") closeModal(m);
      if (e.key === "Tab") { /* ловушка фокуса */
        var f = all(m, "button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])").filter(function (x) { return !x.disabled; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* Тост: Sherikkon.toast("Текст", {action:"Отменить", onAction:fn, duration:4000}) */
  function toast(text, opt) {
    opt = opt || {};
    var region = document.querySelector(".sk-toast-region");
    if (!region) { region = document.createElement("div"); region.className = "sk-toast-region"; region.setAttribute("role", "status"); region.setAttribute("aria-live", "polite"); document.body.appendChild(region); }
    var t = document.createElement("div"); t.className = "sk-toast";
    var icon = document.createElement("span"); icon.className = "sk-toast__icon"; icon.textContent = "✓"; t.appendChild(icon);
    var s = document.createElement("span"); s.textContent = text; t.appendChild(s);
    if (opt.action) { var a = document.createElement("button"); a.className = "sk-link"; a.style.cssText = "border:0;background:none;cursor:pointer;font:inherit;padding:0"; a.textContent = opt.action; a.onclick = function () { if (opt.onAction) opt.onAction(); hide(); }; t.appendChild(a); }
    region.appendChild(t);
    function hide() { t.classList.add("is-leaving"); setTimeout(function () { t.remove(); }, 320); }
    setTimeout(hide, opt.duration || 4000);
    return hide;
  }

  /* Карусель: .sk-carousel > .sk-carousel__rail, [data-sk-prev], [data-sk-next], .sk-carousel__dots */
  function carousel(root) {
    all(root, ".sk-carousel").forEach(function (c) {
      if (c.__sk) return; c.__sk = 1;
      var rail = c.querySelector(".sk-carousel__rail"); if (!rail) return;
      var items = Array.prototype.slice.call(rail.children);
      function stepBy(d) { var w = items[0].getBoundingClientRect().width + 20; rail.scrollBy({ left: d * w, behavior: reduce ? "auto" : "smooth" }); }
      var p = c.querySelector("[data-sk-prev]"), n = c.querySelector("[data-sk-next]");
      if (p) p.addEventListener("click", function () { stepBy(-1); });
      if (n) n.addEventListener("click", function () { stepBy(1); });
      rail.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); stepBy(1); } if (e.key === "ArrowLeft") { e.preventDefault(); stepBy(-1); } });
      var dots = c.querySelector(".sk-carousel__dots");
      function update() {
        var i = Math.round(rail.scrollLeft / (items[0].getBoundingClientRect().width + 20));
        if (dots) all(dots, ".sk-carousel__dot").forEach(function (d, k) { d.setAttribute("aria-current", k === i ? "true" : "false"); });
        if (p) p.disabled = rail.scrollLeft < 4;
        if (n) n.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4;
      }
      if (dots) {
        dots.innerHTML = "";
        items.forEach(function (it, k) { var d = document.createElement("button"); d.className = "sk-carousel__dot"; d.setAttribute("aria-label", "Слайд " + (k + 1)); d.onclick = function () { rail.scrollTo({ left: k * (items[0].getBoundingClientRect().width + 20), behavior: reduce ? "auto" : "smooth" }); }; dots.appendChild(d); });
      }
      rail.addEventListener("scroll", function () { clearTimeout(rail.__t); rail.__t = setTimeout(update, 60); });
      update();
    });
  }

  /* Навигация: .sk-nav__burger[aria-controls] */
  function nav(root) {
    all(root, ".sk-nav__burger").forEach(function (b) {
      if (b.__sk) return; b.__sk = 1;
      b.addEventListener("click", function () {
        var m = document.getElementById(b.getAttribute("aria-controls")); if (!m) return;
        var open = !m.classList.contains("is-open");
        m.classList.toggle("is-open", open); b.setAttribute("aria-expanded", open ? "true" : "false");
        b.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      });
    });
  }

  /* Переключатель языка: .sk-lang > .sk-lang__item[data-lang] */
  function lang(root) {
    all(root, ".sk-lang").forEach(function (g) {
      if (g.__sk) return; g.__sk = 1;
      g.addEventListener("click", function (e) {
        var b = e.target.closest(".sk-lang__item"); if (!b) return;
        all(g, ".sk-lang__item").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        g.dispatchEvent(new CustomEvent("sk:lang", { bubbles: true, detail: { lang: b.getAttribute("data-lang") } }));
      });
    });
  }

  /* Форма: form[data-sk-validate]; поля с required, data-sk-pattern, data-sk-msg */
  function validateField(input) {
    var field = input.closest(".sk-field, .sk-choice"); if (!field) return true;
    var v = input.type === "checkbox" ? input.checked : input.value.trim();
    var ok = true;
    if (input.required && !v) ok = false;
    if (ok && input.getAttribute("data-sk-pattern") && v) ok = new RegExp(input.getAttribute("data-sk-pattern")).test(String(v).replace(/\s/g, ""));
    field.classList.toggle("is-error", !ok);
    input.setAttribute("aria-invalid", ok ? "false" : "true");
    var msg = field.querySelector(".sk-field__error");
    if (msg) { msg.textContent = ok ? "" : (input.getAttribute("data-sk-msg") || "Проверьте поле"); msg.hidden = ok; }
    return ok;
  }
  function forms(root) {
    all(root, "form[data-sk-validate]").forEach(function (f) {
      if (f.__sk) return; f.__sk = 1; f.noValidate = true;
      all(f, "input, select, textarea").forEach(function (i) {
        i.addEventListener("blur", function () { if (i.value || i.closest(".is-error")) validateField(i); });
        i.addEventListener("input", function () { if (i.closest(".is-error")) validateField(i); });
        i.addEventListener("change", function () { if (i.type === "checkbox") validateField(i); });
      });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var bad = all(f, "input, select, textarea").filter(function (i) { return !validateField(i); });
        if (bad.length) { bad[0].focus(); return; }
        var btn = f.querySelector("[type=submit]");
        if (btn) { btn.classList.add("is-loading"); btn.setAttribute("aria-busy", "true"); }
        setTimeout(function () {
          if (btn) { btn.classList.remove("is-loading"); btn.removeAttribute("aria-busy"); }
          f.dispatchEvent(new CustomEvent("sk:submit", { detail: new FormData(f) }));
        }, 900);
      });
    });
  }

  /* Появление при прокрутке и счётчики: .sk-reveal, [data-sk-count] */
  function count(el) {
    var to = parseFloat(el.getAttribute("data-sk-count")), pre = el.getAttribute("data-sk-prefix") || "", suf = el.getAttribute("data-sk-suffix") || "";
    if (reduce) { el.textContent = pre + to + suf; return; }
    var t0 = performance.now();
    (function f(t) { var k = Math.min(1, (t - t0) / 1200); el.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function reveal(root) {
    var els = all(root, ".sk-reveal, [data-sk-count], .sk-step");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; el.classList.add("is-visible");
        if (el.hasAttribute("data-sk-count")) count(el);
        io.unobserve(el);
      });
    }, { threshold: 0.2 });
    els.forEach(function (e) { io.observe(e); });
  }

  function init(root) { root = root || document; tabs(root); accordion(root); modal(root); carousel(root); nav(root); lang(root); forms(root); reveal(root); }

  window.Sherikkon = { init: init, toast: toast, openModal: openModal, closeModal: function (id) { var m = document.getElementById(id); if (m) closeModal(m); }, validate: validateField, version: "1.0.0" };
})();

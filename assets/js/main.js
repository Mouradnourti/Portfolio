/* ==========================================================================
   Mourad Nourti — Portfolio v2 · motion & interactions
   Vanilla JS. Lenis (smooth scroll) is optional: everything works without it.
   ========================================================================== */
(function () {
  "use strict";

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isHome = html.getAttribute("data-page") === "home";
  var lenis = null;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function store(method, key, val) {
    try { return method === "get" ? sessionStorage.getItem(key) : sessionStorage.setItem(key, val); } catch (e) { return null; }
  }
  function release() { html.classList.add("ready"); html.classList.remove("loading", "pt"); }

  /* ------------------------------------------------------------------
     1. Smooth scroll (Lenis)
     ------------------------------------------------------------------ */
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  function navOffset() { return -(parseFloat(getComputedStyle(html).getPropertyValue("--nav-h")) || 72) - 8; }
  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : navOffset(), duration: 1.4 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }

  /* ------------------------------------------------------------------
     2. Page curtain + first-visit loader
     ------------------------------------------------------------------ */
  var curtain = document.createElement("div");
  curtain.className = "curtain";
  curtain.setAttribute("aria-hidden", "true");
  document.body.appendChild(curtain);

  function startPage() {
    if (store("get", "mn-curtain")) {
      try { sessionStorage.removeItem("mn-curtain"); } catch (e) {}
      curtain.classList.add("is-cover");
      html.classList.remove("pt");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          curtain.classList.remove("is-cover");
          curtain.classList.add("is-out");
          setTimeout(release, 250);
        });
      });
      return;
    }
    if (isHome && html.classList.contains("loading")) { runLoader(); return; }
    release();
  }

  function runLoader() {
    var loader = document.createElement("div");
    loader.className = "loader";
    loader.setAttribute("aria-hidden", "true");
    loader.innerHTML =
      '<div class="loader__top"><span>Mourad Nourti — Portfolio</span><span>Web &amp; software</span></div>' +
      '<div><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:24px">' +
      '<p class="loader__name"><span>Mourad&nbsp;</span><span class="serif">Nourti</span></p>' +
      '<p class="loader__count">000</p></div><div class="loader__bar"><i></i></div></div>';
    document.body.appendChild(loader);
    html.classList.remove("loading");
    var count = loader.querySelector(".loader__count");
    var bar = loader.querySelector(".loader__bar i");
    var t0 = performance.now(), dur = 1500;
    (function step(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - p, 3);
      count.textContent = String(Math.round(e * 100)).padStart(3, "0");
      bar.style.transform = "scaleX(" + e + ")";
      if (p < 1) return requestAnimationFrame(step);
      store("set", "mn-seen", "1");
      setTimeout(function () {
        loader.classList.add("is-done");
        setTimeout(release, 250);
        setTimeout(function () { loader.remove(); }, 1100);
      }, 180);
    })(t0);
  }

  // Animate out when navigating to another page of the site
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    if (a.hasAttribute("download") || a.origin !== location.origin) return;

    // Same-page anchor → smooth scroll
    if (a.pathname === location.pathname && a.hash) {
      var id = a.hash.slice(1);
      var target = id === "top" ? 0 : document.getElementById(id);
      if (target === 0 || target) {
        e.preventDefault();
        setMenu(false);
        scrollToTarget(target);
      }
      return;
    }
    if (a.pathname === location.pathname) return;
    if (reduce) return;
    e.preventDefault();
    store("set", "mn-curtain", "1");
    curtain.classList.remove("is-out", "is-cover");
    void curtain.offsetWidth;
    curtain.classList.add("is-in");
    setTimeout(function () { window.location.href = a.href; }, 620);
  });
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) { curtain.className = "curtain"; release(); }
  });

  /* ------------------------------------------------------------------
     3. Navigation
     ------------------------------------------------------------------ */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.querySelector(".mobile-menu");
  var lastY = window.scrollY;

  function setMenu(open) {
    if (!nav || !menu || !toggle) return;
    if (open === nav.classList.contains("is-open")) return;
    nav.classList.toggle("is-open", open);
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  if (toggle) toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  window.addEventListener("resize", function () { if (window.innerWidth > 1080) setMenu(false); });

  function navOnScroll() {
    if (!nav) return;
    var y = window.scrollY;
    var hide = y > lastY && y > 240 && !nav.classList.contains("is-open");
    nav.classList.toggle("is-scrolled", y > 24);
    if (Math.abs(y - lastY) > 4) nav.classList.toggle("is-hidden", hide);
    lastY = y;
  }

  // Active section highlight
  var navLinks = document.querySelectorAll('.nav__links a[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.remove("is-active"); });
        if (map[entry.target.id]) map[entry.target.id].classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section, main > div").forEach(function (s) { spy.observe(s); });
  }

  /* ------------------------------------------------------------------
     4. Text splitting + reveals
     ------------------------------------------------------------------ */
  function wrapWords(el, cls, inner) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n, i = 0;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var parts = node.textContent.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement("span");
        w.className = cls;
        w.style.setProperty("--wi", i++);
        if (inner) {
          var s = document.createElement("span");
          s.className = inner;
          s.textContent = part;
          w.appendChild(s);
        } else {
          w.textContent = part;
        }
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return el.querySelectorAll("." + cls);
  }

  var splits = document.querySelectorAll(".split");
  splits.forEach(function (el) { wrapWords(el, "w", "w__in"); });

  var revealTargets = document.querySelectorAll(".reveal, .split");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ------------------------------------------------------------------
     5. Hero: rotating word + cursor-following glow
     ------------------------------------------------------------------ */
  var rot = document.querySelector(".rotator");
  if (rot) {
    var words = rot.querySelectorAll(".rotator__word");
    var current = 0;
    var size = function () { rot.style.width = words[current].offsetWidth + "px"; };
    var initRot = function () {
      rot.classList.add("is-ready");
      words[0].classList.add("is-current");
      size();
      if (reduce || words.length < 2) return;
      setInterval(function () {
        var prev = words[current];
        current = (current + 1) % words.length;
        var next = words[current];
        prev.classList.remove("is-current");
        prev.classList.add("is-leaving");
        next.classList.add("is-current");
        size();
        setTimeout(function () {
          prev.style.transition = "none";
          prev.classList.remove("is-leaving");
          void prev.offsetWidth;
          prev.style.transition = "";
        }, 950);
      }, 2600);
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(initRot);
    window.addEventListener("resize", size);
  }

  var hero = document.querySelector(".hero");
  var glow = document.querySelector(".hero__glow");
  if (hero && glow && finePointer && !reduce) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      glow.style.setProperty("--gx", ((e.clientX - r.left) / r.width) * 100 + "%");
      glow.style.setProperty("--gy", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  }

  /* ------------------------------------------------------------------
     6. Counters
     ------------------------------------------------------------------ */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        cio.unobserve(entry.target);
        var el = entry.target, to = +el.getAttribute("data-count"), t0 = performance.now(), dur = 1800;
        (function step(now) {
          var p = clamp((now - t0) / dur, 0, 1);
          el.textContent = Math.round((1 - Math.pow(1 - p, 4)) * to);
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { c.textContent = "0"; cio.observe(c); });
  }

  /* ------------------------------------------------------------------
     7. Scroll-driven effects (one rAF-throttled loop)
     ------------------------------------------------------------------ */
  var scrubs = [];
  var vh = window.innerHeight;
  var desktop = function () { return window.innerWidth > 860; };

  // 7a. Stacking project cards
  var cards = Array.prototype.slice.call(document.querySelectorAll(".scard"));
  if (cards.length > 1 && !reduce) {
    scrubs.push(function () {
      cards.forEach(function (card, i) {
        var next = cards[i + 1];
        if (!next || !desktop()) { card.style.transform = ""; card.style.filter = ""; return; }
        var nextStick = parseFloat(getComputedStyle(next).top) || 0;
        var p = clamp(1 - (next.getBoundingClientRect().top - nextStick) / card.offsetHeight, 0, 1);
        card.style.transform = "scale(" + (1 - 0.07 * p) + ")";
        card.style.filter = "brightness(" + (1 - 0.55 * p) + ")";
      });
    });
  }

  // 7b. Process progress line
  var process = document.querySelector(".process");
  if (process) {
    var steps = process.querySelectorAll(".step");
    var fill = process.querySelector(".process__fill");
    if (reduce) {
      process.classList.add("no-scrub");
      steps.forEach(function (s) { s.classList.add("is-lit"); });
    } else {
      scrubs.push(function () {
        var r = process.getBoundingClientRect();
        var p = clamp((vh * 0.78 - r.top) / (vh * 0.45), 0, 1);
        if (fill) fill.style.setProperty("--p", p);
        steps.forEach(function (s, i) { s.classList.toggle("is-lit", p >= i / steps.length + 0.02 || p === 1); });
      });
    }
  }

  // 7c. Words light up while reading
  document.querySelectorAll(".scrub-group").forEach(function (group) {
    if (reduce) return;
    var ws = [];
    group.querySelectorAll(".scrub-text").forEach(function (p) {
      ws = ws.concat(Array.prototype.slice.call(wrapWords(p, "sw")));
    });
    scrubs.push(function () {
      var r = group.getBoundingClientRect();
      var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.2), 0, 1);
      var lit = p * ws.length * 1.15;
      ws.forEach(function (w, i) { w.style.setProperty("--o", (0.16 + 0.84 * clamp(lit - i, 0, 1)).toFixed(2)); });
    });
  });

  // 7d. Parallax images
  document.querySelectorAll("[data-parallax]").forEach(function (img) {
    if (reduce) return;
    var amt = parseFloat(img.getAttribute("data-parallax")) || 10;
    scrubs.push(function () {
      var r = img.parentElement.getBoundingClientRect();
      var p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      img.style.transform = "translate3d(0," + (-amt * p).toFixed(2) + "%,0)";
    });
  });

  // 7e. Case-study cover grows into place
  var cover = document.querySelector(".case-cover__wrap");
  if (cover && !reduce) {
    scrubs.push(function () {
      var r = cover.getBoundingClientRect();
      var p = clamp((vh - r.top) / (vh * 0.7), 0, 1);
      cover.style.transform = "scale(" + (0.9 + 0.1 * p).toFixed(4) + ")";
    });
  }

  // 7f. Marquees react to scroll speed & direction
  var marqueeAnims = [];
  document.querySelectorAll(".marquee__track").forEach(function (t) {
    if (t.getAnimations) marqueeAnims = marqueeAnims.concat(t.getAnimations());
  });
  var velocity = 0, prevY = window.scrollY, dir = 1;
  if (marqueeAnims.length && !reduce) {
    scrubs.push(function () {
      var y = window.scrollY;
      var d = y - prevY;
      prevY = y;
      if (Math.abs(d) > 0.5) dir = d > 0 ? 1 : -1;
      velocity += (Math.min(Math.abs(d), 80) - velocity) * 0.12;
    });
    (function decay() {
      velocity *= 0.94;
      var rate = dir * (1 + velocity / 7);
      marqueeAnims.forEach(function (a) { a.playbackRate = rate; });
      requestAnimationFrame(decay);
    })();
  }

  var ticking = false;
  function runScrubs() { ticking = false; navOnScroll(); scrubs.forEach(function (f) { f(); }); }
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(runScrubs); } }
  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", function () { vh = window.innerHeight; requestTick(); });
  runScrubs();

  /* ------------------------------------------------------------------
     8. Custom cursor, magnetic buttons, spotlight cards
     ------------------------------------------------------------------ */
  if (finePointer && !reduce) {
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "cursor is-hidden";
    ring.className = "cursor-ring is-hidden";
    ring.innerHTML = "<span></span>";
    var label = ring.querySelector("span");
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    html.classList.add("has-cursor");

    var mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      dot.classList.remove("is-hidden");
      ring.classList.remove("is-hidden");
    }, { passive: true });
    document.addEventListener("pointerleave", function () { dot.classList.add("is-hidden"); ring.classList.add("is-hidden"); });
    (function follow() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      requestAnimationFrame(follow);
    })();
    document.addEventListener("pointerover", function (e) {
      var t = e.target;
      var labelled = t.closest("[data-cursor]");
      var field = t.closest("input, textarea, select");
      var link = t.closest("a, button, summary, label, [role='button']");
      // A real button inside a labelled card gets the normal link ring, not the card label
      if (labelled && link && link !== labelled && labelled.contains(link) && !link.classList.contains("scard__link")) labelled = null;
      ring.classList.toggle("is-label", !!labelled);
      ring.classList.toggle("is-link", !labelled && !!link);
      label.textContent = labelled ? labelled.getAttribute("data-cursor") : "";
      dot.classList.toggle("is-hidden", !!field || !!labelled);
      ring.classList.toggle("is-hidden", !!field);
    });

    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var strength = parseFloat(el.getAttribute("data-magnetic")) || 0.3;
      el.style.transition = (el.style.transition ? el.style.transition + "," : "") + "transform 0.6s cubic-bezier(0.16,1,0.3,1)";
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * strength;
        var y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = "translate(" + x + "px," + y + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });

    document.addEventListener("pointermove", function (e) {
      var card = e.target.closest && e.target.closest("[data-spotlight]");
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     9. Footer wordmark fits the full width
     ------------------------------------------------------------------ */
  var wm = document.querySelector(".wordmark");
  function fitWordmark() {
    if (!wm) return;
    var span = wm.firstElementChild;
    wm.style.fontSize = "100px";
    var w = span.getBoundingClientRect().width;
    if (w) wm.style.fontSize = (100 * (wm.clientWidth * 0.985)) / w + "px";
  }
  if (wm) {
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fitWordmark);
    window.addEventListener("resize", fitWordmark);
  }

  /* ------------------------------------------------------------------
     10. Copy email · contact form · lightbox · year
     ------------------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-copy");
      var text = btn.querySelector("span");
      var done = function () {
        btn.classList.add("is-copied");
        if (text) text.textContent = "Copied";
        setTimeout(function () { btn.classList.remove("is-copied"); if (text) text.textContent = "Copy"; }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, function () { window.prompt("Copy this email:", value); });
      } else {
        window.prompt("Copy this email:", value);
      }
    });
  });

  var form = document.querySelector("#contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var to = form.getAttribute("data-to");
      var name = String(data.get("name") || "").trim();
      var type = String(data.get("type") || "");
      var subject = "New project enquiry" + (type ? " — " + type : "") + (name ? " (" + name + ")" : "");
      var body =
        "Hi Mourad,\n\n" + String(data.get("message") || "").trim() +
        "\n\n—\nName: " + name + "\nEmail: " + (data.get("email") || "") +
        (type ? "\nProject type: " + type : "") +
        (data.get("timeline") ? "\nTimeline: " + data.get("timeline") : "");
      window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var status = form.querySelector(".form__status");
      if (status) {
        status.innerHTML = 'Your email app should open with the message ready to send. Nothing happened? Write to <a href="mailto:' + to + '">' + to + "</a>.";
      }
    });
  }

  var triggers = document.querySelectorAll("[data-lightbox]");
  if (triggers.length) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Image preview");
    box.innerHTML =
      '<button class="lightbox__close" type="button" aria-label="Close preview">' +
      '<svg class="icon icon--stroke" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<figure><img alt=""><p></p></figure>';
    document.body.appendChild(box);
    var boxImg = box.querySelector("img"), boxCap = box.querySelector("p"), closeBtn = box.querySelector(".lightbox__close");
    var lastFocus = null;
    var close = function () {
      box.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lenis) lenis.start();
      if (lastFocus) lastFocus.focus();
    };
    triggers.forEach(function (t) {
      t.addEventListener("click", function () {
        var img = t.querySelector("img");
        lastFocus = t;
        boxImg.src = t.getAttribute("data-lightbox") || img.src;
        boxImg.alt = img ? img.alt : "";
        boxCap.textContent = t.getAttribute("data-caption") || "";
        box.classList.add("is-open");
        document.body.style.overflow = "hidden";
        if (lenis) lenis.stop();
        closeBtn.focus();
      });
    });
    box.addEventListener("click", function (e) { if (e.target === box || e.target.closest(".lightbox__close")) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("is-open")) close(); });
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  startPage();
})();

(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Phone menu
  var menu = document.querySelector(".menu"), nav = document.getElementById("nav");
  function setMenu(open) { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); }
  menu.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
  nav.addEventListener("click", function () { setMenu(false); });

  // Project list filter; the choice stays in the address so it survives Back and can be shared
  var filters = all("[data-filter]");
  function filter(type, save) {
    if (!filters.some(function (b) { return b.dataset.filter === type; })) type = "all";
    var shown = 0;
    filters.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.filter === type); });
    all("[data-types]").forEach(function (row) {
      row.hidden = type !== "all" && row.dataset.types.split(" ").indexOf(type) < 0;
      if (!row.hidden) shown++;
    });
    if (save) {
      history.replaceState(null, "", type === "all" ? location.pathname : "?type=" + type);
      document.getElementById("filter-status").textContent = shown + " projects shown";
    }
  }
  if (filters.length) {
    filters.forEach(function (b) { b.addEventListener("click", function () { filter(b.dataset.filter, true); }); });
    filter(new URLSearchParams(location.search).get("type") || "all", false);
  }

  // Copy buttons
  all("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1800); };
      var ask = function () { window.prompt("Copy this:", b.dataset.copy); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, ask); else ask();
    });
  });

  // Contact form: prepares the message in the visitor's own email app
  var form = document.getElementById("contact-form");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form), name = d.get("name").trim();
    location.href = "mailto:" + form.dataset.to + "?subject=" + encodeURIComponent("New project from " + name) +
      "&body=" + encodeURIComponent("Hi Mourad,\n\n" + d.get("message").trim() + "\n\n" + name + "\n" + d.get("email"));
    form.querySelector(".status").textContent = "Your email app should open now. If it doesn't, write to " + form.dataset.to + ".";
  });

  // Screenshots, full size
  var zooms = all("[data-zoom]");
  if (zooms.length && window.HTMLDialogElement) {
    var box = document.createElement("dialog");
    box.setAttribute("aria-label", "Screenshot");
    box.innerHTML = '<button type="button">Close</button><img alt="">';
    document.body.appendChild(box);
    box.addEventListener("click", function (e) { if (e.target.tagName !== "IMG") box.close(); });
    zooms.forEach(function (b) {
      b.addEventListener("click", function () {
        var pic = box.querySelector("img");
        pic.src = b.dataset.zoom; pic.alt = b.querySelector("img").alt;
        box.showModal();
      });
    });
  }

  all("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

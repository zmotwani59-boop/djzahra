/* DJ Zahra — site script.
   1) Loads assets/heart.riv into the hero when the file exists.
      Until then the stand-in artwork (logo + line-art vessels) stays up.
   2) Highlights the nav item for the section on screen. */
(function () {
  "use strict";

  var RIVE_PATH = "assets/heart.riv";          // drop your export here, keep this name
  var RIVE_CDN = "https://unpkg.com/@rive-app/canvas@2";

  function initSite() {
    var slot = document.getElementById("rive-slot");
    if (!slot || window.__djzahraInit) return;
    window.__djzahraInit = true;
    initRive(slot);
    initNav();
  }

  window.initSite = initSite;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSite);
  } else {
    initSite();
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function initRive(slot) {
    var canvas = document.getElementById("rive-canvas");
    if (!canvas) return;
    fetch(RIVE_PATH, { method: "HEAD" })
      .then(function (res) {
        if (!res.ok) throw new Error("no riv file yet");
        return loadScript(RIVE_CDN);
      })
      .then(function () {
        /* global rive */
        return new rive.Rive({
          src: RIVE_PATH,
          canvas: canvas,
          autoplay: true,
          layout: new rive.Layout({
            fit: rive.Fit.Contain,
            alignment: rive.Alignment.Center
          }),
          onLoad: function () {
            slot.classList.add("rive-live");
          },
          onLoadError: function () {
            slot.classList.remove("rive-live");
          }
        });
      })
      .catch(function () {
        /* no heart.riv yet (or offline): the stand-in artwork simply stays */
      });
  }

  function initNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".nav-item"));
    if (!links.length || !("IntersectionObserver" in window)) return;
    var byHash = {};
    links.forEach(function (a) {
      var id = a.getAttribute("href");
      var sec = id && document.querySelector(id);
      if (sec) byHash[id] = { link: a, sec: sec };
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var item = byHash["#" + entry.target.id];
        if (item && entry.isIntersecting) {
          links.forEach(function (a) { a.classList.remove("active"); });
          item.link.classList.add("active");
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    Object.keys(byHash).forEach(function (k) { observer.observe(byHash[k].sec); });
  }
})();

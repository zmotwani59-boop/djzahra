/* DJ Zahra — site script.
   1) Loads assets/heart.riv into the hero when the file exists.
      Until then the stand-in artwork (logo + line-art vessels) stays up.
   2) Highlights the nav item for the section on screen. */
(function () {
  "use strict";

  var RIVE_PATH = "assets/heart.riv";          // drop your export here, keep this name
  var RIVE_B64 = "assets/heart.riv.b64.txt";
  var RIVE_CDN = "https://unpkg.com/@rive-app/canvas@2";

  function initSite() {
    var slot = document.getElementById("rive-slot");
    if (!slot || window.__djzahraInit) return;
    window.__djzahraInit = true;
    initRive(slot);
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
    /* Use assets/heart.riv if it is there; otherwise decode the text copy
       (assets/heart.riv.b64.txt), which is the same file stored as text. */
    function getRiv() {
      return fetch(RIVE_PATH, { method: "HEAD" }).then(function (res) {
        if (res.ok) return { src: RIVE_PATH };
        throw new Error("no binary");
      }).catch(function () {
        return fetch(RIVE_B64).then(function (res) {
          if (!res.ok) throw new Error("no riv file yet");
          return res.text();
        }).then(function (txt) {
          var bin = atob(txt.trim());
          var bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return { buffer: bytes.buffer };
        });
      });
    }
    Promise.all([getRiv(), loadScript(RIVE_CDN)])
      .then(function (res) {
        var source = res[0];
        var map = {
          tap_mixes: "mixes.html", tap_livesets: "live-sets.html", tap_about: "about.html",
          tap_events: "events.html", tap_bookings: "bookings.html", cue_needle: "mixes.html"
        };
        var r = new rive.Rive({
          src: source.src,
          buffer: source.buffer,
          canvas: canvas,
          autoplay: true,
          autoBind: true,
          stateMachines: "Main",
          layout: new rive.Layout({
            fit: rive.Fit.Contain,
            alignment: rive.Alignment.Center
          }),
          onLoad: function () {
            slot.classList.add("rive-live");
            document.body.classList.add("rive-on");
            r.resizeDrawingSurfaceToCanvas();
            /* Her artwork has its own nav; show the page nav once you scroll past it. */
            var onScroll = function () {
              var past = window.scrollY > slot.offsetTop + slot.offsetHeight * 0.6;
              document.body.classList.toggle("past-hero", past);
            };
            window.addEventListener("scroll", onScroll, { passive: true });
            onScroll();
            /* Her buttons open their own pages. Play a mix (cue_needle) opens Mixes. */
            window.__djzRive = r;
            var inst = r.viewModelInstance;
            if (inst) {
              Object.keys(map).forEach(function (name) {
                var t = inst.trigger(name);
                if (t) t.on(function () {
                  (window.__djzFired = window.__djzFired || []).push(name); /* test hook */
                  if (window.__djzNoScroll) return;
                  window.location.href = map[name];
                });
              });
            }
          },
          onLoadError: function () {
            slot.classList.remove("rive-live");
            document.body.classList.remove("rive-on");
          }
        });
        window.addEventListener("resize", function () { r.resizeDrawingSurfaceToCanvas(); });
        return r;
      })
      .catch(function () {
        /* no heart.riv yet (or offline): the stand-in artwork simply stays */
      });
  }
})();

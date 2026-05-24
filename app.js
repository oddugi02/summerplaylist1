(function () {
  "use strict";

  const playlist = (window.MUSIC_PLAYLIST || []).slice();
  if (!playlist.length) {
    console.warn("[mixtape] MUSIC_PLAYLIST가 비어 있어요.");
    return;
  }

  const grid = document.getElementById("grid");
  const audio = document.getElementById("audio");
  const cd = document.getElementById("cd");
  const cdLabel = document.getElementById("cdLabel");
  const lcdLine1 = document.getElementById("lcdLine1");
  const lcdLine2 = document.getElementById("lcdLine2");
  const lcdLine3 = document.getElementById("lcdLine3");
  const lcdMeta = document.getElementById("lcdMeta");
  const btnPlay = document.getElementById("btnPlay");
  const btnPause = document.getElementById("btnPause");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnEject = document.getElementById("btnEject");
  const prog = document.getElementById("prog");
  const progCur = document.getElementById("progCur");
  const progTot = document.getElementById("progTot");
  const vol = document.getElementById("vol");
  const trackCount = document.getElementById("trackCount");

  let selectedIndex = -1;
  let selectedCard = null;
  let progScrub = false;
  let progSkip = false;

  function syncProgFillStyle() {
    const n = parseInt(prog.value, 10);
    const pct = Math.max(0, Math.min(100, n / 10));
    prog.style.setProperty("--prog-pct", pct + "%");
  }

  function syncVolFillStyle() {
    const n = parseInt(vol.value, 10);
    const pct = Math.max(0, Math.min(100, n));
    vol.style.setProperty("--vol-pct", pct + "%");
  }

  function formatTrackTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const total = Math.floor(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m + ":" + (s < 10 ? "0" + s : String(s));
  }

  function formatTrackTimeHMS(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const total = Math.floor(sec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) {
      return h + ":" + (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
    }
    return m + ":" + (s < 10 ? "0" + s : s);
  }

  function updateCountLabel() {
    if (selectedIndex >= 0) {
      trackCount.textContent =
        String(selectedIndex + 1).padStart(2, "0") + " / " + String(playlist.length).padStart(2, "0");
    } else {
      trackCount.textContent = "-- / " + String(playlist.length).padStart(2, "0");
    }
  }

  function updateMetaRows() {
    const rows = lcdMeta.querySelectorAll(".mixtape__lcd-meta-row");
    const track = selectedIndex >= 0 ? playlist[selectedIndex] : null;
    if (!track || !audio.src) {
      rows[0].textContent = "—";
      rows[1].textContent = "—";
      rows[2].textContent = "—";
      return;
    }
    const d = audio.duration;
    rows[0].textContent = track.fileLabel;
    rows[1].textContent = "Audio file";
    rows[2].textContent =
      "Duration: " + (isFinite(d) && d > 0 ? formatTrackTimeHMS(d) : "—");
  }

  function syncCdCover() {
    const track = selectedIndex >= 0 ? playlist[selectedIndex] : null;
    if (track) {
      cdLabel.style.backgroundImage = 'url("' + track.cover + '")';
      cd.classList.remove("mixtape-cd--empty");
    } else {
      cdLabel.style.backgroundImage = "";
      cd.classList.add("mixtape-cd--empty");
    }
  }

  /** 33⅓ RPM 등속(1800ms/회전) + 짧은 가속 램프 + 정지 시 관성 코스트 (WAAPI) */
  var cdSpinLoopAnim = null;
  var cdSpinRampAnim = null;
  var cdRampMeta = null;
  var cdCoastHandler = null;
  var cdSpinLoopStartDeg = 0;
  var LP_MS = 1800;
  var LP_RAMP_MS = 540;
  var LP_RAMP_DEG = 118;
  var LP_COAST_MS = 2080;
  var LP_COAST_EXTRA_LO = 62;
  var LP_COAST_EXTRA_HI = 118;

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function readRotationDeg(el) {
    var inline = el.style.transform;
    if (inline) {
      var rm = inline.match(/rotate\(\s*([-0-9.eE]+)\s*deg\s*\)/);
      if (rm) {
        return parseFloat(rm[1]);
      }
    }
    var t = window.getComputedStyle(el).transform;
    if (!t || t === "none") return 0;
    var m = t.match(/matrix\(\s*([^)]+)\s*\)/);
    if (!m) return 0;
    var p = m[1].split(",").map(parseFloat);
    if (p.length !== 6) return 0;
    return (Math.atan2(p[1], p[0]) * 180) / Math.PI;
  }

  function cancelCdCoastListener() {
    if (cdCoastHandler) {
      cd.removeEventListener("transitionend", cdCoastHandler);
      cdCoastHandler = null;
    }
    cd.style.transition = "";
  }

  function cancelCdSpinAnimations() {
    if (cdSpinLoopAnim) {
      cdSpinLoopAnim.cancel();
      cdSpinLoopAnim = null;
    }
    if (cdSpinRampAnim) {
      cdSpinRampAnim.cancel();
      cdSpinRampAnim = null;
    }
    cdRampMeta = null;
  }

  function startCdLpLoop(fromDeg) {
    cdSpinLoopStartDeg = fromDeg;
    cdSpinLoopAnim = cd.animate(
      [
        { transform: "rotate(" + fromDeg + "deg)" },
        { transform: "rotate(" + (fromDeg + 360) + "deg)" },
      ],
      { duration: LP_MS, iterations: Infinity, easing: "linear" }
    );
  }

  function runCdCoastFrom(angleDeg) {
    cancelCdCoastListener();
    var extra =
      LP_COAST_EXTRA_LO + Math.random() * (LP_COAST_EXTRA_HI - LP_COAST_EXTRA_LO);
    cd.style.transition = "none";
    cd.style.transform = "rotate(" + angleDeg + "deg)";
    void cd.offsetWidth;
    cdCoastHandler = function (ev) {
      if (ev.target !== cd || ev.propertyName !== "transform") return;
      cd.removeEventListener("transitionend", cdCoastHandler);
      cdCoastHandler = null;
      cd.style.transition = "";
      cd.style.transform = "";
    };
    cd.addEventListener("transitionend", cdCoastHandler);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        if (!cdCoastHandler) return;
        cd.style.transition =
          "transform " + LP_COAST_MS + "ms cubic-bezier(0.18, 1, 0.31, 1)";
        cd.style.transform = "rotate(" + (angleDeg + extra) + "deg)";
      });
    });
  }

  function setCdSpinning(on) {
    cd.classList.remove("mixtape-cd--spinning");
    if (typeof cd.animate !== "function" || prefersReducedMotion()) {
      cancelCdSpinAnimations();
      cancelCdCoastListener();
      if (!on) {
        cd.style.transform = "";
        cd.style.transition = "";
      }
      cd.classList.toggle("mixtape-cd--spinning", !!on);
      return;
    }
    if (on) {
      cancelCdCoastListener();
      var start = readRotationDeg(cd);
      cancelCdSpinAnimations();
      cd.style.transition = "none";
      cd.style.transform = "rotate(" + start + "deg)";
      void cd.offsetWidth;
      cdRampMeta = {
        from: start,
        deltaDeg: LP_RAMP_DEG,
        durationMs: LP_RAMP_MS,
      };
      cdSpinRampAnim = cd.animate(
        [
          { transform: "rotate(" + start + "deg)" },
          { transform: "rotate(" + (start + LP_RAMP_DEG) + "deg)" },
        ],
        {
          duration: LP_RAMP_MS,
          easing: "cubic-bezier(0.42, 0, 0.78, 1)",
          fill: "forwards",
        }
      );
      cdSpinRampAnim.onfinish = function () {
        cdSpinRampAnim = null;
        var meta = cdRampMeta;
        cdRampMeta = null;
        if (!meta) return;
        if (audio.paused) return;
        startCdLpLoop(meta.from + meta.deltaDeg);
      };
    } else {
      var ang = null;
      if (cdSpinLoopAnim) {
        var ct = cdSpinLoopAnim.currentTime;
        ang = cdSpinLoopStartDeg + (ct / LP_MS) * 360;
        cdSpinLoopAnim.cancel();
        cdSpinLoopAnim = null;
      } else if (cdSpinRampAnim) {
        var ct2 = cdSpinRampAnim.currentTime;
        var meta2 = cdRampMeta;
        if (meta2) {
          ang = meta2.from + (ct2 / meta2.durationMs) * meta2.deltaDeg;
        } else {
          ang = readRotationDeg(cd);
        }
        cdSpinRampAnim.cancel();
        cdSpinRampAnim = null;
        cdRampMeta = null;
      } else {
        return;
      }
      runCdCoastFrom(ang);
    }
  }

  function clearPlayingFlag() {
    const all = grid.querySelectorAll(".mixtape-disc");
    all.forEach(function (el) {
      el.classList.remove("mixtape-disc--playing");
    });
  }

  function applyPlayingFlag() {
    clearPlayingFlag();
    if (selectedCard && !audio.paused) {
      selectedCard.classList.add("mixtape-disc--playing");
    }
  }

  function selectTrack(index, autoPlay) {
    if (index < 0 || index >= playlist.length) return;
    const track = playlist[index];

    if (selectedCard) {
      selectedCard.classList.remove("mixtape-disc--selected");
      selectedCard.setAttribute("aria-pressed", "false");
    }
    selectedIndex = index;
    selectedCard = grid.querySelectorAll(".mixtape-disc")[index];
    if (selectedCard) {
      selectedCard.classList.add("mixtape-disc--selected");
      selectedCard.setAttribute("aria-pressed", "true");
    }

    lcdLine1.textContent = track.artist;
    lcdLine2.textContent = track.title;
    lcdLine3.textContent = "디스크를 다시 누르면 일시정지/재개돼요.";

    const needNewSrc =
      !audio.src || audio.getAttribute("data-mix-id") !== track.id;
    if (needNewSrc) {
      audio.pause();
      audio.src = track.src;
      audio.setAttribute("data-mix-id", track.id);
    }

    syncCdCover();
    updateMetaRows();
    updateCountLabel();

    if (autoPlay) {
      if (needNewSrc) {
        audio.currentTime = 0;
      }
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          lcdLine3.textContent = "(재생 실패 · mp3 파일 경로를 확인해 주세요)";
        });
      }
    }
  }

  function eject() {
    audio.pause();
    audio.removeAttribute("src");
    audio.removeAttribute("data-mix-id");
    audio.load();
    if (selectedCard) {
      selectedCard.classList.remove("mixtape-disc--selected");
      selectedCard.setAttribute("aria-pressed", "false");
    }
    selectedCard = null;
    selectedIndex = -1;

    lcdLine1.textContent = "[비어 있음]";
    lcdLine2.textContent = "선택된 디스크 없음";
    lcdLine3.textContent = "오른쪽에서 디스크를 한 번 누르면 바로 재생돼요.";

    progSkip = true;
    prog.value = "0";
    progSkip = false;
    syncProgFillStyle();
    progCur.textContent = "0:00";
    progTot.textContent = "/ —";

    updateMetaRows();
    syncCdCover();
    updateCountLabel();
    setCdSpinning(false);
    clearPlayingFlag();
  }

  function buildGrid() {
    playlist.forEach(function (track, idx) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "mixtape-disc";
      card.setAttribute("aria-label", track.artist + " — " + track.title);
      card.setAttribute("aria-pressed", "false");

      const art = document.createElement("span");
      art.className = "mixtape-disc__art";
      const img = document.createElement("img");
      img.src = track.cover;
      img.alt = "";
      img.width = 64;
      img.height = 64;
      img.loading = "lazy";
      img.draggable = false;
      art.appendChild(img);

      const meta = document.createElement("span");
      meta.className = "mixtape-disc__meta";
      const titleEl = document.createElement("span");
      titleEl.className = "mixtape-disc__title";
      titleEl.textContent = track.title;
      const artistEl = document.createElement("span");
      artistEl.className = "mixtape-disc__artist";
      artistEl.textContent = track.artist;
      meta.appendChild(titleEl);
      meta.appendChild(artistEl);

      const fname = document.createElement("span");
      fname.className = "mixtape-disc__file";
      fname.textContent = track.fileLabel;

      const dur = document.createElement("span");
      dur.className = "mixtape-disc__dur";
      dur.textContent = "·····";

      card.appendChild(art);
      card.appendChild(meta);
      card.appendChild(fname);
      card.appendChild(dur);

      card.addEventListener("click", function () {
        if (selectedIndex === idx) {
          if (audio.paused) {
            const p = audio.play();
            if (p && typeof p.catch === "function") {
              p.catch(function () {});
            }
          } else {
            audio.pause();
          }
        } else {
          selectTrack(idx, true);
        }
      });

      grid.appendChild(card);

      preloadDuration(track, idx);
    });
  }

  function preloadDuration(track, idx) {
    const probe = document.createElement("audio");
    probe.preload = "metadata";
    probe.src = track.src;
    probe.addEventListener("loadedmetadata", function () {
      const d = probe.duration;
      if (isFinite(d) && d > 0) {
        const durEl = grid.querySelectorAll(".mixtape-disc__dur")[idx];
        if (durEl) durEl.textContent = formatTrackTime(d);
      }
    });
    probe.addEventListener("error", function () {
      const durEl = grid.querySelectorAll(".mixtape-disc__dur")[idx];
      if (durEl) durEl.textContent = "파일 없음";
    });
  }

  audio.addEventListener("play", function () {
    setCdSpinning(true);
    btnPlay.classList.add("mixtape-btn--active");
    applyPlayingFlag();
  });

  audio.addEventListener("pause", function () {
    setCdSpinning(false);
    btnPlay.classList.remove("mixtape-btn--active");
    applyPlayingFlag();
  });

  audio.addEventListener("loadedmetadata", function () {
    updateMetaRows();
    const d = audio.duration;
    const id = audio.getAttribute("data-mix-id");
    const idx = id
      ? playlist.findIndex(function (t) {
          return t.id === id;
        })
      : -1;
    if (isFinite(d) && d > 0 && idx >= 0) {
      const durEl = grid.querySelectorAll(".mixtape-disc__dur")[idx];
      if (durEl) durEl.textContent = formatTrackTime(d);
      progTot.textContent = "/ " + formatTrackTimeHMS(d);
    }
    syncProgFillStyle();
  });

  audio.addEventListener("timeupdate", function () {
    if (progScrub || selectedIndex < 0) return;
    const d = audio.duration;
    if (!isFinite(d) || d <= 0) return;
    const frac = audio.currentTime / d;
    progSkip = true;
    prog.value = String(Math.round(frac * 1000));
    progSkip = false;
    syncProgFillStyle();
    progCur.textContent = formatTrackTime(audio.currentTime);
  });

  audio.addEventListener("ended", function () {
    setCdSpinning(false);
    if (selectedIndex >= 0 && selectedIndex < playlist.length - 1) {
      selectTrack(selectedIndex + 1, true);
    } else {
      applyPlayingFlag();
    }
  });

  audio.addEventListener("error", function () {
    lcdLine2.textContent = "(파일을 불러오지 못했어요)";
    lcdLine3.textContent = "assets/music/tracks/ 안의 mp3 경로를 확인해 주세요.";
    setCdSpinning(false);
  });

  btnPlay.addEventListener("click", function () {
    if (selectedIndex < 0) {
      selectTrack(0, true);
      return;
    }
    audio.play().catch(function () {});
  });

  btnPause.addEventListener("click", function () {
    audio.pause();
  });

  btnEject.addEventListener("click", function () {
    eject();
  });

  btnPrev.addEventListener("click", function () {
    if (selectedIndex <= 0) {
      selectTrack(playlist.length - 1, !audio.paused || selectedIndex < 0);
    } else {
      selectTrack(selectedIndex - 1, !audio.paused);
    }
  });

  btnNext.addEventListener("click", function () {
    if (selectedIndex < 0 || selectedIndex >= playlist.length - 1) {
      selectTrack(0, !audio.paused || selectedIndex < 0);
    } else {
      selectTrack(selectedIndex + 1, !audio.paused);
    }
  });

  prog.addEventListener("pointerdown", function () {
    progScrub = true;
  });
  prog.addEventListener("pointerup", function () {
    progScrub = false;
  });
  prog.addEventListener("pointercancel", function () {
    progScrub = false;
  });

  prog.addEventListener("input", function () {
    syncProgFillStyle();
    if (progSkip) return;
    const d = audio.duration;
    if (selectedIndex < 0 || !isFinite(d) || d <= 0) return;
    const frac = parseInt(prog.value, 10) / 1000;
    audio.currentTime = frac * d;
    progCur.textContent = formatTrackTime(audio.currentTime);
  });

  vol.addEventListener("input", function () {
    syncVolFillStyle();
    const v = parseInt(vol.value, 10);
    audio.volume = Math.max(0, Math.min(1, v / 100));
  });

  document.addEventListener("keydown", function (e) {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.code === "Space") {
      e.preventDefault();
      if (selectedIndex < 0) {
        selectTrack(0, true);
      } else if (audio.paused) {
        audio.play().catch(function () {});
      } else {
        audio.pause();
      }
    } else if (e.code === "ArrowRight") {
      btnNext.click();
    } else if (e.code === "ArrowLeft") {
      btnPrev.click();
    }
  });

  audio.volume = parseInt(vol.value, 10) / 100;

  buildGrid();
  updateCountLabel();
  syncProgFillStyle();
  syncVolFillStyle();
})();

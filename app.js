(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const audio = $("#audio");
  const playButton = $("#play");
  const prevButton = $("#prev");
  const nextButton = $("#next");
  const loopButton = $("#loop");
  const seek = $("#seek");
  const cur = $("#cur");
  const dur = $("#dur");
  const vol = $("#vol");
  const playlist = $("#playlist");
  const nowTitle = $("#nowTitle");
  const nowMeta = $("#nowMeta");
  const nowDesc = $("#nowDesc");

  let current = 0;
  let loopOne = false;
  let seeking = false;

  const track = () => TRACKS[current];
  const playing = () => !audio.paused && !audio.ended;

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60);
    return `${minutes}:${String(rest).padStart(2, "0")}`;
  };

  const escapeHtml = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

  const fillRange = (input, ratio) => {
    const percent = Math.max(0, Math.min(1, ratio)) * 100;
    input.style.setProperty("--p", `${percent}%`);
  };

  const buildPlaylist = () => {
    TRACKS.forEach((item, index) => {
      const row = document.createElement("li");
      row.className = "track";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "track-main";
      button.dataset.index = String(index);
      const info = item.original ? "original" : item.credit.toLowerCase();
      button.innerHTML = `
        <span class="track-num">${item.num}</span>
        <span class="track-title">${escapeHtml(item.title)}</span>
        <span class="track-info" title="${item.original ? "Original track" : `Made with ${escapeHtml(item.credit)}`}">${escapeHtml(info)}</span>
        <span class="track-time">${formatTime(item.duration)}</span>`;
      button.addEventListener("click", () => {
        if (index === current) togglePlay();
        else setTrack(index, true);
      });
      const links = document.createElement("span");
      links.className = "track-links";
      links.innerHTML = item.src
        ? `<a href="${item.src}" download title="Download ${escapeHtml(item.title)} as SNDH, source code and patterns">sndh+src ↓</a>`
        : `<a href="${item.sndh}" download title="Download ${escapeHtml(item.title)} as SNDH">sndh ↓</a>`;
      row.appendChild(button);
      row.appendChild(links);
      playlist.appendChild(row);
    });
  };

  const updatePlaylist = () => {
    playlist.querySelectorAll(".track").forEach((row, index) => {
      const active = index === current;
      row.classList.toggle("is-current", active);
      row.classList.toggle("is-playing", active && playing());
      const button = row.querySelector(".track-main");
      if (!button) return;
      if (active) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  };

  const updateNow = () => {
    const item = track();
    nowTitle.textContent = item.title;
    nowMeta.textContent = item.original
      ? `${formatTime(item.duration)} · ${item.credit} · ${item.year} · original SNDH`
      : `${formatTime(item.duration)} · ${item.credit} · ${item.key} · ${item.bpm} BPM`;
    nowDesc.textContent = item.desc;
  };

  const updatePlayState = () => {
    playButton.textContent = playing() ? "pause" : "play";
    playButton.setAttribute("aria-label", playing() ? "Pause" : "Play");
    updatePlaylist();
  };

  const play = () => {
    if (audio.ended) audio.currentTime = 0;
    const promise = audio.play();
    if (promise) promise.catch(() => {});
  };

  const togglePlay = () => {
    if (audio.paused) play();
    else audio.pause();
  };

  const setTrack = (index, autoplay) => {
    current = (index + TRACKS.length) % TRACKS.length;
    const item = track();
    audio.src = item.mp3;
    audio.load();
    audio.loop = loopOne;
    cur.textContent = "0:00";
    dur.textContent = formatTime(item.duration);
    seek.value = "0";
    fillRange(seek, 0);
    updateNow();
    updatePlaylist();
    if (autoplay) play();
  };

  const nextTrack = () => {
    const wasPlaying = playing();
    setTrack(current < TRACKS.length - 1 ? current + 1 : 0, wasPlaying);
  };

  const previousTrack = () => {
    const wasPlaying = playing();
    if (audio.currentTime > 3 && !audio.paused) {
      audio.currentTime = 0;
      return;
    }
    setTrack(current > 0 ? current - 1 : TRACKS.length - 1, wasPlaying);
  };

  playButton.addEventListener("click", togglePlay);
  nextButton.addEventListener("click", nextTrack);
  prevButton.addEventListener("click", previousTrack);

  loopButton.addEventListener("click", () => {
    loopOne = !loopOne;
    audio.loop = loopOne;
    loopButton.setAttribute("aria-pressed", String(loopOne));
    loopButton.setAttribute("aria-label", loopOne ? "Stop looping the track" : "Loop track");
  });

  seek.addEventListener("pointerdown", () => { seeking = true; });
  seek.addEventListener("pointerup", () => { seeking = false; });
  seek.addEventListener("pointercancel", () => { seeking = false; });
  seek.addEventListener("input", () => {
    const item = track();
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : item.duration;
    const ratio = Number(seek.value) / 1000;
    audio.currentTime = ratio * duration;
    cur.textContent = formatTime(audio.currentTime);
    fillRange(seek, ratio);
  });

  vol.addEventListener("input", () => {
    audio.volume = Number(vol.value) / 100;
    fillRange(vol, audio.volume);
  });

  audio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      dur.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (seeking) return;
    const item = track();
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : item.duration;
    const ratio = duration > 0 ? Math.min(1, audio.currentTime / duration) : 0;
    cur.textContent = formatTime(audio.currentTime);
    seek.value = String(Math.round(ratio * 1000));
    fillRange(seek, ratio);
  });

  audio.addEventListener("play", updatePlayState);
  audio.addEventListener("pause", updatePlayState);
  audio.addEventListener("ended", () => {
    if (loopOne) return;
    if (current < TRACKS.length - 1) setTrack(current + 1, true);
    else updatePlayState();
  });

  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space") return;
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(tag)) return;
    event.preventDefault();
    togglePlay();
  });

  audio.volume = Number(vol.value) / 100;
  fillRange(vol, audio.volume);
  buildPlaylist();
  setTrack(0, false);
  updatePlayState();
})();

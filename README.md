# AI killed chiptune composers yet?

**Can an LLM absorb the spirit of 1990s demoscene music creation?**

One Atari ST SNDH file, one prompt, two models, seven new tracks. The source is
**Reality** by **Big Alec** (Gunnar Gaubatz / Delta Force), released in 1992.
The original is included for comparison; the seven pastiches were written with
DeepSeek and Opus.

Live site: **https://aikccy.wab.com/**  
Repository: **https://github.com/N0NameN0/AIKCCY**

## Tracks

| # | Track | Credit | Length |
|---|---|---|---|
| 00 | Reality | Big Alec, 1992 — original | 2:18 |
| 01 | Neon Undertow | DeepSeek | 2:20 |
| 02 | Copper Mirage | DeepSeek | 1:42 |
| 03 | Delta Drift | DeepSeek | 1:53 |
| 04 | Raster Sunrise | DeepSeek | 1:45 |
| 05 | Cobalt Rain | Opus | 1:53 |
| 06 | Vector Bloom | Opus | 1:42 |
| 07 | Midnight Relay | Opus | 2:01 |

## The site

A plain static page: one audio player, one playlist, selected-track details,
and download links. No artwork, no build step, no external requests.

```
.
├── index.html
├── favicon.svg
├── style.css
├── tracks.js
├── app.js
├── audio/              8 MP3s (player source only)
├── sndh/               original Reality SNDH
├── src/                source ZIP per generated track
├── README.md
└── .gitignore
```

- `Reality` (row 00) has a direct **SNDH** download.
- Tracks 01–07 have a single **`sndh+src`** download containing the SNDH,
  assembly source, build notes, and readable pattern sheet.
- The MP3s are used by the player but are not offered as downloads.

### Player

Single `<audio>` element with custom controls: play/pause, previous/next,
loop, seek, volume, and auto-advance. The playlist shows number, title,
`original / deepseek / opus`, duration, and the download link. The
selected-track panel shows the duration, credit, key, tempo and a short
description.

Keyboard: `Space` toggles playback when focus is not in a form field.

## Source archives

Each `src/<track>-src.zip` contains:

- `main.s` — 68000 replay routine and SNDH header
- `song.s` — instruments and patterns, included by `main.s`
- the prebuilt `.sndh`
- `<track>_patterns.txt` — readable pattern sheet
- `BUILD.txt` — vasm and Devpac build notes

Rebuild with vasm:

```sh
vasmm68k_mot -Fbin -m68000 -o <track>.sndh main.s
```

On a real Atari ST, assemble `main.s` with Devpac. If your assembler expects
CRLF text, convert `main.s` and `song.s` first.

The original **Reality** source is not included. Only its SNDH is offered for
download; its MP3 is used by the player.

## Credits

- **Reality** (1992): Big Alec — Gunnar Gaubatz, Delta Force.
- New tracks and code: Antoine Santo aka NoNameNo^WAB.
- Tracks 01–04: made with DeepSeek.
- Tracks 05–07: made with Opus.
- Tools used during development: `psgplay`, `vasm`, Python, ffmpeg.

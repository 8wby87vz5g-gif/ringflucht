# RINGFLUCHT – Kurzvideos (Stand 18.12.2026)

20 fertige MP4-Dateien: 10 Themen, je Deutsch (`-de`) und Englisch (`-en`).

| Nr | Thema | Deutsch | Englisch | Länge |
|---|---|---|---|---|
| 01 | 30 Sekunden | `ringflucht-01-30-sekunden-de.mp4` | `…-en.mp4` | 22,3 s |
| 02 | Reflexe | `ringflucht-02-reflexe-de.mp4` | `…-en.mp4` | 20,9 s |
| 03 | Noch eine Runde | `ringflucht-03-noch-eine-runde-de.mp4` | `…-en.mp4` | 17,4 s |
| 04 | Rekord schlagen | `ringflucht-04-rekord-schlagen-de.mp4` | `…-en.mp4` | 24,4 s |
| 05 | Reaktion | `ringflucht-05-reaktion-de.mp4` | `…-en.mp4` | 18,4 s |
| 06 | Tageslauf | `ringflucht-06-tageslauf-de.mp4` | `…-en.mp4` | 26,4 s |
| 07 | Wochenlauf | `ringflucht-07-wochenlauf-de.mp4` | `…-en.mp4` | 21,7 s |
| 08 | Knapp | `ringflucht-08-knapp-de.mp4` | `…-en.mp4` | 19,6 s |
| 09 | Einhand | `ringflucht-09-einhand-de.mp4` | `…-en.mp4` | 25,4 s |
| 10 | Letzter Versuch | `ringflucht-10-letzter-versuch-de.mp4` | `…-en.mp4` | 23,4 s |

## Technik
- 1080 × 1920 (9:16), H.264, AAC-Ton, 25–30 fps.
- Aufnahme: echtes Spiel im Headless-Chrome per Playwright (`tools/record-videos.mjs`), Bot mit echter Spielphysik; Netzwerk-API während der Aufnahme blockiert (keine Live-Scores).
- Schnitt/Ton: FFmpeg – Hook (erste 2 s), Challenge-Einblendung, Untertitel, Zoom-Schnitte, Marke + `ringflucht.muray-d.de`, selbst synthetisierte Musik und Treffer-/Erfolgstöne.
- Rohaufnahmen: `raw/01.webm … raw/10.webm`.
- Neu erzeugen: `node tools/record-videos.mjs all` (alle) oder `node tools/record-videos.mjs encode 04` (nur Schnitt neu).

## Veröffentlichung
Noch nichts veröffentlicht. Für TikTok, Instagram Reels und YouTube Shorts vorgesehen; Veröffentlichung nur nach Freigabe.

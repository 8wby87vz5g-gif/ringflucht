# RINGFLUCHT – Marketingpaket 5.0 (Stand 18.12.2026)

Alles hier ist lokal erstellt und **nicht veröffentlicht**. Veröffentlichen nur nach Freigabe des Eigentümers.

## 1. Gameplay-Videos (10 Themen, DE + EN = 20 MP4)

Alle in `marketing/videos/`, 1080×1920 (9:16), echte Spielaufnahmen (Playwright + FFmpeg), 15–28 s, mit Hook, Untertitel, Marke, URL und selbst erzeugtem Ton. Übersicht: `marketing/videos/README.md`.

| Nr | Thema | Datei (DE) | Länge DE |
|---|---|---|---|
| 01 | 30 Sekunden | `ringflucht-01-30-sekunden-de.mp4` | 22,3 s |
| 02 | Reflexe | `ringflucht-02-reflexe-de.mp4` | 20,9 s |
| 03 | Noch eine Runde | `ringflucht-03-noch-eine-runde-de.mp4` | 17,4 s |
| 04 | Rekord schlagen | `ringflucht-04-rekord-schlagen-de.mp4` | 24,4 s |
| 05 | Reaktion | `ringflucht-05-reaktion-de.mp4` | 18,4 s |
| 06 | Tageslauf | `ringflucht-06-tageslauf-de.mp4` | 26,4 s |
| 07 | Wochenlauf | `ringflucht-07-wochenlauf-de.mp4` | 21,7 s |
| 08 | Knapp | `ringflucht-08-knapp-de.mp4` | 19,6 s |
| 09 | Einhand | `ringflucht-09-einhand-de.mp4` | 25,4 s |
| 10 | Letzter Versuch | `ringflucht-10-letzter-versuch-de.mp4` | 23,4 s |

Die englischen Fassungen heißen genauso, nur mit `-en.mp4` am Ende.

## 2. App-Trailer (DE + EN)

- `marketing/videos/trailer-ringflucht-de.mp4`
- `marketing/videos/trailer-ringflucht-en.mp4`
- Format: 1920×1080 (16:9), 25 s, H.264 + AAC. Gebaut aus echten Szenen der Videos 01, 04, 06, 08 und 09 (5 × 5 s), mit Titel, Untertitel je Szene und Adresse am Ende.
- Neu bauen: `node tools/make-trailer.mjs`

## 3. QR-Code-Werbegrafiken

Alle in `marketing/qr/`:

| Datei | Größe | Ziel |
|---|---|---|
| `qr-apk-download.png` | 1024×1024 | https://ringflucht.muray-d.de/downloads/ringflucht.apk (Android-App 5.0.0, sicher per HTTPS) |
| `qr-pwa-play.png` | 1024×1024 | https://ringflucht.muray-d.de/ (Browser/PWA) |
| `promo-qr-apk-story.png` | 1080×1920 | Story-Grafik „Android-App laden – kostenlos spielen“ mit QR |
| `promo-qr-pwa-story.png` | 1080×1920 | Story-Grafik „Jetzt spielen – ohne Download“ mit QR |
| `promo-qr-apk-square.png` | 1080×1080 | Quadrat-Post Android-App |
| `promo-qr-pwa-square.png` | 1080×1080 | Quadrat-Post Browser |

Neu erzeugen: `python tools/make-qr-promos.py` (kostenlos, lokal, Python qrcode + Pillow).

## 4. Highscore-Challenges (fertige Posts, DE/EN)

Zielzahlen sind Vorgaben, keine behaupteten Rekorde. Link jeweils: https://ringflucht.muray-d.de/

| Tag | Deutsch | English |
|---|---|---|
| 1 | 🎯 **Highscore-Challenge:** Überlebe 15 Sekunden! Schaffst du mehr? | 🎯 **Highscore challenge:** Survive 15 seconds! Can you do more? |
| 2 | 🎯 **Highscore-Challenge:** Erreiche Stufe 3 (ab 60 Sekunden). Zeig deine Zeit! | 🎯 **Highscore challenge:** Reach Level 3 (60 seconds). Show your time! |
| 3 | ⚡ **Highscore-Challenge:** 20 Sekunden im Tageslauf. Alle spielen heute dieselben Ringe. | ⚡ **Highscore challenge:** 20 seconds in the Daily Run. Everyone gets the same rings today. |
| 4 | 🔥 **Highscore-Challenge:** Schaff 3 knappe Lücken in Folge. Bleib ruhig! | 🔥 **Highscore challenge:** Hit 3 tight gaps in a row. Stay calm! |
| 5 | 🏆 **Highscore-Challenge:** Schlag deine eigene Bestzeit um 0,5 Sekunden. | 🏆 **Highscore challenge:** Beat your own best time by 0.5 seconds. |
| 6 | 🎯 **Highscore-Challenge:** 30 Sekunden! Das ist Stufe 2. Schaffst du Stufe 3? | 🎯 **Highscore challenge:** 30 seconds! That is Level 2. Can you reach Level 3? |
| 7 | ⚡ **Highscore-Challenge:** Platz 1 im Tageslauf. Heute ist noch alles offen. | ⚡ **Highscore challenge:** Rank 1 in the Daily Run. Everything is still open today. |
| 8 | 🔥 **Highscore-Challenge:** 45 Sekunden im Wochenlauf. Sieben Tage für deine Bestzeit. | 🔥 **Highscore challenge:** 45 seconds in the Weekly Run. Seven days for your best time. |
| 9 | 🏆 **Highscore-Challenge:** Schick deine Zeit an einen Freund und schlag seine. | 🏆 **Highscore challenge:** Send your time to a friend and beat theirs. |
| 10 | 🎯 **Highscore-Challenge:** Eine Woche jeden Tag eine Runde – schaffst du die 7-Tage-Serie? | 🎯 **Highscore challenge:** One run a day for a week – can you keep a 7-day streak? |

## 5. TikTok / Instagram Reels / YouTube Shorts – fertige Captions

### TikTok + Instagram Reels (kurz, mit Video 01–10 kombinierbar)
1. Ein Tippen. Zwei Seiten. Kein Ende. Schaffst du 30 Sekunden? #ringflucht #arcade #neon
2. Dieses Spiel testet deine Reflexe. Wie weit kommst du? #reflexe #handygame
3. Nur noch eine Runde … wirklich nur eine. #arcade #sucht
4. Kannst du meine Zeit schlagen? #highscore #challenge
5. Die Ringe werden schneller. Die Lücke wird enger. Bleib ruhig. #ringflucht
6. Jeden Tag dieselben Ringe für alle: Tageslauf! #dailygame
7. Eine Woche für die Bestzeit: Wochenlauf! #weeklychallenge
8. KNAPP! 0,1 Sekunden entscheiden. #reaction
9. Mit einem Daumen spielbar. Handy hochkant. #mobilegame
10. Ein Fehler und vorbei. Letzter Versuch? #indiegame

### YouTube Shorts (Titel + Beschreibung)
- Titel: `Kannst du 30 Sekunden überleben? RINGFLUCHT #Shorts` – Beschreibung: `Kostenlos im Browser spielen: https://ringflucht.muray-d.de/ · Ein Tippen, zwei Seiten, kein Ende. Tageslauf, Wochenlauf, Bestenliste.`
- Titel: `Dieses Neon-Spiel testet deine Reflexe #Shorts` – Beschreibung wie oben.
- Titel: `Nur noch eine Runde! #Shorts` – Beschreibung wie oben.
- Englisch: `Can you survive 30 seconds? RINGFLUCHT #Shorts` – `Play free in your browser: https://ringflucht.muray-d.de/`

## 6. Werbetexte Deutsch / Englisch

**Kurz DE:** Ein Tippen. Zwei Seiten. Kein Ende. Drehe dich um die Ringe, triff die Lücke und überlebe so lange wie möglich. Jeden Tag eine neue Bestenliste. Kostenlos im Browser und als Android-App.

**Kurz EN:** One tap. Two sides. No end. Orbit the rings, hit the gap and survive as long as you can. A new leaderboard every day. Free in your browser and as an Android app.

**Call-to-Action DE:** Jetzt kostenlos spielen: https://ringflucht.muray-d.de/ · Android-App: https://ringflucht.muray-d.de/downloads/ringflucht.apk
**Call-to-Action EN:** Play free now: https://ringflucht.muray-d.de/ · Android app: https://ringflucht.muray-d.de/downloads/ringflucht.apk

**App-Store-Kurztext DE (max. 80):** Ein Tippen, zwei Seiten. Überlebe die Ringe im Neon-Look!
**App-Store-Kurztext EN (max. 80):** One tap, two sides. Survive the neon rings!

Weitere 20 Social-Texte und der 30-Tage-Plan stehen in `MARKETINGPAKET.md`.

## 7. PWA-Installationsanleitung

`docs/PWA-INSTALLATION.md` (Deutsch und Englisch, Android, iPhone/iPad, Computer, Offline-Hinweis).

## 8. Freigaben (offen)

1. Veröffentlichung der Videos/Trailer/QR-Grafiken auf TikTok, Instagram, YouTube, Facebook usw. – nur nach „Ja“ des Eigentümers.
2. Werbekonto für bezahlte Anzeigen: nicht vorhanden, keine Ausgaben.

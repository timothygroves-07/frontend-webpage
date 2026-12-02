# Villa Calce · Val d'Orcia, Toscana

Frontend-Projekt aus Modul 293: eine statische Website zur Vermietung einer (fiktiven) High-End-Villa in der Toskana, ohne Backend. Design: Brutalism, schlicht, mit Animationen und Scrolleffekten.

**Live:** https://timothygroves-07.github.io/frontend-webpage/

## Dateien

- `index.html`: Struktur und Inhalt
- `styles.css`: Gestaltung (Bootstrap-Variablen überschrieben, eigene Klassen auf Deutsch)
- `app.js`: Interaktivität, Live-Daten (jQuery) und Animationen (GSAP)
- `img/villa/`: Fotos von Unsplash
- `docs/wireframe.drawio`: Wireframe (draw.io, noch aus der ersten Version)
- `docs/validierung-und-tests.md`: W3C- und PageSpeed-Resultate mit Analyse
- `docs/http-protokoll.md`: HTTP-Übungen und Repetitionsfragen
- `admin.html`, `admin.js`, `admin.css`: Verwaltung der Buchungen
- `config.js`: Supabase-URL und anon Key
- `supabase/`: Datenbank-Schema und Einrichtungsanleitung

## Technik

- Bootstrap 5.3 und jQuery 3.7 via CDN
- GSAP 3.12 mit ScrollTrigger (Scroll-Animationen, horizontale Galerie, Parallax)
- Schriften: Syne, Inter Tight, JetBrains Mono (Google Fonts)

## Features

| Feature | API |
|---|---|
| „Gerade in Val d'Orcia“: Ortszeit, Temperatur, Himmel, Wind und Countdown bis Sonnenuntergang an der Villa, lädt beim Scrollen und aktualisiert sich selbst | Open-Meteo |
| Buchungsformular mit Validierung, Saisonpreisen, Anzeige belegter Zeiträume | Supabase (Postgres) |
| Verwaltung `admin.html`: Login, Kennzahlen, Filter, Status, Notiz, Löschen | Supabase Auth |

> Die ursprünglichen Auftrags-Features (Katze, Bitcoin, Wetter Zürich mit Chart, Ladestationen Winterthur, Leaflet-Karte) wurden am 02.12.2026 auf Wunsch entfernt und durch die Live-Sektion ersetzt. Der Code ist in der Git-Historie (Commit `98e6496`).

> Backend: siehe `supabase/README.md`. Der anon Key in `config.js` ist öffentlich und darf das sein: Besucher können nur Anfragen anlegen, lesen kann nur der eingeloggte Admin (Row Level Security).

## Animationen

- Hero: Titel steigt Buchstabe für Buchstabe auf, Bild mit Parallax
- Manifest: Wörter werden beim Scrollen nacheinander sichtbar
- Bilder werden von unten aufgedeckt, Zahlen zählen hoch
- Galerie: auf Desktop festgehalten und seitwärts gescrollt, auf dem Handy zum Wischen
- Räume: Vorschaubild folgt der Maus
- Wer im Betriebssystem «Bewegung reduzieren» eingestellt hat, bekommt keine Animationen

## Lokal ansehen

Ordner in VS Code öffnen und unten rechts auf **Go Live** klicken (Extension „Live Server“).

## Veröffentlichen

Die Seite läuft über GitHub Pages (Branch `main`, Root). Jeder Push auf `main` aktualisiert die Live-Seite automatisch nach etwa einer Minute.

## Noch offen

- Erkenntnisse aus PageSpeed umsetzen (siehe `docs/validierung-und-tests.md`)
- Wireframe an das neue Design anpassen

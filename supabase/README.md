# Backend einrichten (Supabase)

Die Website bleibt statisch auf GitHub Pages. Die Buchungsanfragen landen in einer Postgres-Datenbank bei Supabase (Gratis-Plan reicht). Verwaltet werden sie auf `admin.html`.

```
Browser (index.html)  ──POST──▶  Supabase REST-API  ──▶  Tabelle "buchungen"
Browser (admin.html)  ──Login──▶  Supabase Auth      ──▶  lesen, Status ändern, löschen
```

## 1. Projekt anlegen
1. Auf https://supabase.com mit GitHub anmelden, **New project**.
2. Name `villa-calce`, Region **Central EU (Frankfurt)** oder **Zurich**, ein Datenbank-Passwort setzen (gut aufbewahren, wird hier nicht gebraucht).

## 2. Datenbank aufsetzen
1. Links **SQL Editor** → **New query**.
2. Den ganzen Inhalt von `schema.sql` hineinkopieren und **Run**.
3. Unter **Table Editor** erscheint die Tabelle `buchungen`.

## 3. Admin-Konto anlegen
1. **Authentication → Users → Add user → Create new user**: deine E-Mail und ein Passwort, Haken bei „Auto Confirm User“.
2. **Authentication → Sign In / Providers**: „Allow new users to sign up“ **ausschalten**. Sonst könnte sich jeder ein Konto machen und die Buchungen lesen.

## 4. Website verbinden
1. **Project Settings → API** (oder Button **Connect**): die **Project URL** und den **anon public** (bzw. **publishable**) Key kopieren.
2. In `config.js` eintragen.
3. **Nie** den `service_role`- bzw. `secret`-Key verwenden: Der umgeht alle Sicherheitsregeln.

## Sicherheit (wer darf was?)

| | Besucher (anon) | Admin (eingeloggt) |
|---|---|---|
| Anfrage anlegen | ja | ja |
| Anfragen lesen | nein | ja |
| Status/Notiz ändern | nein | ja |
| Löschen | nein | ja |
| Belegte Zeiträume sehen | ja, nur Daten ohne Namen (Funktion `belegte_zeitraeume`) | ja |

Die Datenbank prüft jede Anfrage selbst (Mindestaufenthalt 3 Nächte, 1 bis 12 Gäste, E-Mail- und Telefonformat, Textlängen). So nützt es nichts, die Prüfungen im Browser zu umgehen: **never trust user input**.

## Verwalten
`https://timothygroves-07.github.io/frontend-webpage/admin.html` (Link „Verwaltung“ im Footer):
- Kennzahlen: neue und bestätigte Anfragen, gebuchte Nächte, Umsatz
- Filter nach Status
- Klick auf eine Anfrage: alle Angaben, Status ändern (neu, bestätigt, abgelehnt, storniert), interne Notiz, Antwort per Mail, löschen
- Bestätigte Zeiträume erscheinen im Formular automatisch als „bereits belegt“ und können nicht mehr angefragt werden.

# NocoDB · Buchungen als Tabelle verwalten

NocoDB läuft lokal in Docker und zeigt die Tabelle `buchungen` aus Supabase wie eine Tabellenkalkulation: sortieren, filtern, Status ändern, Kanban nach Status, Kalender nach Anreise.

```
NocoDB (localhost:8080)  ──Postgres──▶  Supabase-Datenbank  ◀──  Website-Formular
```

## Starten und stoppen
Im Terminal im Ordner `nocodb/`:

```bash
docker compose up -d
```

Danach http://localhost:8080 öffnen. Stoppen mit `docker compose down`. Docker Desktop muss laufen.

## Einmalig: Konto und Datenbank verbinden
1. **Konto anlegen:** Beim ersten Öffnen fragt NocoDB nach E-Mail und Passwort. Das ist ein Konto nur für deine lokale NocoDB.
2. **Datenbank verbinden:** Base erstellen → **Connect External Data** (oder „Data Source“) → **PostgreSQL**.
3. Die Werte holst du in Supabase über den Button **Connect** oben im Projekt, Reiter **Session pooler** (der „Direct connection“ geht aus Docker auf dem Mac oft nicht, weil er nur IPv6 kann):
   - **Host:** `aws-…-eu-west-1.pooler.supabase.com` (wie in Supabase angezeigt)
   - **Port:** `5432`
   - **User:** `postgres.rjehuscvojipzuelluat`
   - **Password:** dein Datenbank-Passwort vom Anlegen des Projekts
   - **Database:** `postgres`
   - **Schema:** `public`
   - **SSL:** an (`require`)
4. **Test Database Connection**, dann **Submit**. Die Tabelle `buchungen` erscheint.

Passwort vergessen? In Supabase unter **Project Settings → Database → Reset database password**. Danach überall neu eintragen.

## Empfohlene Ansichten
- **Grid „Neu“:** Filter `status = neu`, sortiert nach `erstellt_am` absteigend
- **Kanban:** gruppiert nach `status` (neu → bestätigt / abgelehnt)
- **Kalender:** nach `anreise`

## Achtung
NocoDB verbindet sich als Datenbank-Administrator und umgeht die Row Level Security. Darum nur lokal betreiben (Port ist auf `127.0.0.1` beschränkt) und das Datenbank-Passwort nirgends in Dateien speichern. Die Website und `admin.html` funktionieren unabhängig davon weiter.

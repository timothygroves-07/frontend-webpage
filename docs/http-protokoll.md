# HTTP-Protokoll · Lernblatt

Modul 293, Kapitel „HTTP-Protokoll“. Übungen und Antworten auf die Repetitionsfragen.

---

## Übung 1: Anfragemethode herausfinden (google.ch)

So vorgehen:
1. https://google.ch öffnen, Entwicklertools mit **Cmd + Option + I**, Tab **Network**.
2. Einen Suchbegriff eingeben, z. B. `cinghiale`, Enter.
3. In der Liste den Eintrag `search?q=cinghiale…` anklicken, Tab **Headers**.

Ergebnis:
- **Anfragemethode: GET** (steht bei „Request Method“).
- **Query-Variable: `q`**. Der Suchbegriff steht im Query-String der URL: `https://www.google.ch/search?q=cinghiale&…`
- Weitere Parameter hängen mit `&` dran, z. B. `udm=2` für die Bildersuche.

---

## Übung 2: GET-Request auslösen

Auf der Website im Abschnitt **04 / Jetzt** gibt es den Button **„Cinghiale ansehen“**. Er öffnet die Google-Bildersuche nach dem Lieblingstier, dem toskanischen Wildschwein, in einem neuen Fenster.

Code in `app.js`:

```js
const LIEBLINGSTIER = 'cinghiale toscana';

$('#btn-cinghiale').on('click', function () {
  const url = 'https://www.google.com/search?' + $.param({ q: LIEBLINGSTIER, udm: 2 });
  window.open(url, '_blank', 'noopener');
});
```

- `$.param()` baut aus dem Objekt den Query-String `q=cinghiale%20toscana&udm=2` und kodiert das Leerzeichen als `%20`.
- `window.open(url, '_blank')` öffnet ein neues Fenster. Der Browser schickt dabei einen **GET-Request** an Google.
- `noopener` verhindert, dass die geöffnete Seite auf unsere Seite zugreifen kann (Sicherheit).

---

## Repetitionsfragen

**1. Wie läuft das Zusammenspiel zwischen Client und Server ab?**
Der Client (Browser) schickt einen **Request** an den Server: Methode, Adresse, Header, eventuell Daten. Der Server verarbeitet ihn und schickt eine **Response** zurück: Statuscode, Header und den Inhalt (HTML, CSS, JS, JSON, Bild …). Für eine Webseite passiert das viele Male: zuerst das HTML, dann für jede eingebundene Datei (CSS, Schriften, Bilder, Skripte) ein eigener Request.

**2. Ein Beispiel für eine Angabe aus einem Headerfeld**
- `Content-Type: text/html; charset=utf-8`: sagt, welche Art Inhalt kommt.
- `Cache-Control: max-age=600`: der Browser darf die Datei 10 Minuten zwischenspeichern. (So liefert GitHub Pages unsere Bilder aus.)
- `User-Agent: Mozilla/5.0 …`: sagt dem Server, welcher Browser anfragt.

**3. Was bedeutet der Statuscode 404?**
**Not Found**: Die angefragte Ressource gibt es auf dem Server nicht, z. B. eine falsch geschriebene URL oder eine gelöschte Seite. Es ist ein Client-Fehler (4xx), weil die Anfrage auf etwas zeigt, das nicht existiert.

**4. Wie werden Daten bei GET und bei POST übermittelt?**
- **GET:** Die Daten stehen sichtbar in der URL, als Query-String nach dem `?`.
  Beispiel aus unserer Website (Live-Wetter):
  `https://api.open-meteo.com/v1/forecast?latitude=43.059&longitude=11.637&current=temperature_2m`
- **POST:** Die Daten stehen im **Body** der Anfrage, nicht in der URL.
  Beispiel aus unserer Website (Buchungsformular an webhook.site):
  `POST https://webhook.site/<id>` mit Body `vorname=Gertrud&nachname=Katz&anreise=2027-05-28&…`

**5. Drei Unterschiede zwischen GET und POST**

| | GET | POST |
|---|---|---|
| Wo stehen die Daten? | in der URL | im Body |
| Sichtbar, Lesezeichen, Verlauf | ja, bleibt in Verlauf und Server-Logs | nein |
| Datenmenge | begrenzt (URL-Länge) | praktisch unbegrenzt, auch Dateien |
| Zwischenspeichern (Cache) | möglich | normalerweise nicht |
| Zweck | Daten **holen** | Daten **senden** oder etwas ändern |

Darum gehören Passwörter und Formulardaten nie in einen GET-Request.

**6. Was ist ein Key-Value-Pair und wo kommt es vor?**
Ein Paar aus **Name (Key)** und **Wert (Value)**.
- im Query-String: `q=cinghiale` (Key `q`, Value `cinghiale`)
- in Headern: `Content-Type: application/json`
- in Formulardaten: `vorname=Gertrud`
- in JSON-Antworten: `{ "temperature_2m": 4.1 }`

**7. Grober Aufbau einer HTTP-Response**
1. **Statuszeile**: Protokoll, Statuscode, Text, z. B. `HTTP/2 200 OK`
2. **Header**: Key-Value-Paare, z. B. `Content-Type`, `Content-Length`, `Cache-Control`
3. **Leerzeile**
4. **Body**: der eigentliche Inhalt (HTML, JSON, Bild …)

**8. Vier Request-Methoden und ihre Anwendung**
- **GET**: Daten abrufen (Seite laden, API abfragen)
- **POST**: Daten senden, etwas Neues anlegen (Formular, Buchung)
- **PUT**: eine bestehende Ressource ersetzen oder aktualisieren
- **DELETE**: eine Ressource löschen

Weitere: **PATCH** (Teil einer Ressource ändern), **HEAD** (wie GET, aber nur die Header).

---

## Statuscode-Gruppen

| Gruppe | Bedeutung | Beispiel |
|---|---|---|
| 1xx | Information | 101 Switching Protocols |
| 2xx | Erfolg | 200 OK, 201 Created |
| 3xx | Umleitung | 301 Moved Permanently, 304 Not Modified |
| 4xx | Client-Fehler | 400 Bad Request, 403 Forbidden, 404 Not Found |
| 5xx | Server-Fehler | 500 Internal Server Error, 503 Service Unavailable |

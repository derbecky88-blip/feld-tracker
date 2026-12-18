# Feld-Tracker

Web-App fürs Handy für Lohnunternehmen und Landwirte. Läuft komplett im Browser (`index.html`), braucht https (GitHub Pages).

## Funktionen
- **Arbeitstag**: Fahrt / Arbeit / Pause, Feierabend mit Tätigkeitsnachweis, CSV für Excel.
- **Aufträge**: Auftrag wählen → Einsatz starten (Maschine, Betriebsstunden) → Einsatz beenden
  (Maschinenstunden, Tätigkeit, Diesel ja/nein, Menge, Tankort).
- **Flächen im Auftrag**: Reihenfolge festlegen, Flächen einzeln starten; beim Hineinfahren fragt das Handy,
  ob die Arbeit auf der Fläche starten soll, beim Verlassen, ob auf Fahrt umgeschaltet wird.
- **Auftragsbericht** (Regiebericht / Lieferschein): sammelt die Einsätze aller Mitarbeiter, lässt sich anpassen,
  der Kunde unterschreibt auf dem Handy; danach PDF (Drucken → Als PDF speichern) und CSV für die Abrechnung.
- **Flächen**: zeichnen, ablaufen, aus OpenStreetMap erkennen und Kontur nachziehen, importieren (GeoJSON, KML, Shape-ZIP).
- **Team**: Kollegen live auf der Karte, jeder in eigener Farbe; Spuren je Auftrag, Mitarbeiter und Tag ein-/ausblendbar.
- GPS-Spur ohne Auftrag ein-/ausschaltbar.

## Daten
- Eigene Daten liegen im Speicher des Handys.
- Team-Daten laufen Ende-zu-Ende-verschlüsselt über den öffentlichen MQTT-Server `broker.hivemq.com`;
  der Schlüssel steckt nur im Team-Link. Kein Login, keine Garantie für den Gratis-Server.
- Rollen (Fahrer / Kolonnenführer) sind nur eine Einstellung auf dem Handy, keine echte Rechteverwaltung.
- Bildschirm und Browser müssen während der Aufzeichnung an bleiben.

## Büro-Dashboard (PC)

`buero.html` – am Büro-PC öffnen. Den Link gibt es in der App unter **Team → Büro-Dashboard (PC)** (nur für Kolonnenführer/Admin sichtbar).

- **Live**: alle Mitarbeiter in ihrer Farbe auf der Karte, Tätigkeit, Auftrag, zuletzt gesehen.
- **Aufträge**: anlegen mit Kunde (Pflicht), Datum, Verantwortlichem, Flächen in Reihenfolge und **Team**. Die zugewiesenen Mitarbeiter bekommen einen Hinweis in der App und sehen den Auftrag oben als „Dir zugewiesen“.
- **Abrechnung**: unterschriebene Auftragsberichte, PDF, CSV, „als abgerechnet markieren“.
- **Stunden**: Monatsübersicht je Mitarbeiter, Hinweise nach Arbeitszeitgesetz (über 10 h, Pausen, 11 h Ruhezeit, Sonntag). Korrekturen nur mit Grund; das Original bleibt erhalten, jede Änderung wird protokolliert, und der Mitarbeiter wird benachrichtigt und bestätigt die Kenntnisnahme. CSV für die Lohnabrechnung.
- **Einsätze**, **Maschinen**, **Flächen** (Import mit Kunde, Kunde je Fläche änderbar).

## Weitere Punkte in der App

- Jede Fläche gehört zu einem Kunden (Pflichtfeld beim Anlegen und beim Import).
- **Meine Stunden** (Liste → Meine Stunden): Monatsauswertung der eigenen Arbeitszeit, Änderungen des Büros sichtbar und bestätigbar.
- Karte groß: auf dem Handy auf die Karte tippen oder „⛶ Groß“; beim Zeichnen automatisch. Zurück mit „✕ Karte klein“ oder der Zurück-Taste.
- Benachrichtigungen (Team → Benachrichtigungen erlauben) bei neuem Auftrag und Zeitkorrektur, solange die App offen ist oder im Hintergrund läuft. Echte Push-Nachrichten bei geschlossener App brauchen einen Server (geplant mit Firebase).

## Feste Datenbank (Firebase) und Schnittstelle

Siehe [FIREBASE.md](FIREBASE.md): Einrichtung, Rollen, unveränderbares Korrekturprotokoll und die Schnittstelle `tools/ftapi.mjs` zum Anlegen von Kunden, Maschinen, Mitarbeitern und Aufträgen. Im Büro gibt es dafür außerdem den Tab **Kunden** (Adresse, Telefon, E-Mail, Notiz).

### Maschinen, Tätigkeit, Buchung auf Flächen, Arbeitsbreite
- Auftrag: bis zu 3 Maschinen (Maschine 1 Pflicht) oder Haken „Ohne Maschine tätig“; Tätigkeiten (bis zu 3, z. B. „Räumen“, „Streuen“, „Räumen und Streuen“) werden beim Start zur Auswahl angeboten.
- Einsatz-Start: Fläche wird vorgewählt, Tätigkeit wählen, Maschinen aus dem Auftrag, optional Arbeitsbreite.
- Hineinfahren in eine Auftragsfläche: „Arbeit auf dieser Fläche starten?“ → Tätigkeit wählen → Starten.
- Einsatz beenden: Stunden und bearbeitete ha werden je Fläche gebucht (aus GPS vorausgefüllt) und erscheinen im Auftragsbericht.
- Mit Arbeitsbreite zeichnet die App die bearbeiteten Streifen in echter Breite und zeigt die Abdeckung der Fläche in %.

## Abfragepunkte beim Abschluss (Streumittel usw.)

- **Am Auftrag:** im Auftragsformular unter „Abfragepunkte“ mit „+ Abfragepunkt“ eigene Fragen anlegen (Material, Zahl mit Einheit, Ja/Nein, Freitext). Der Knopf „+ Streumittel“ legt die Frage „von uns geliefert (mit Menge) / vom Kunden gestellt“ an.
- **An der Maschine:** im Büro unter „Maschinen“ → „Abfragen“. Diese Fragen kommen bei jedem Einsatz mit dieser Maschine, egal in welchem Auftrag (z. B. Salzstreuer → Streumittel).
- Beim „Einsatz beenden“ müssen alle Abfragen beantwortet werden. „Von uns geliefert“ braucht eine Menge.
- Im Auftragsbericht: „Material von uns geliefert“ (Summen) und „Angaben beim Abschluss“.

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

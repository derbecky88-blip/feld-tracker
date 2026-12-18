# Feld-Tracker

Web-App fürs Handy: GPS-Spur mit Zeiterfassung (Fahrt / Arbeit / Pause), Punkte und Flächen mit Notizen,
Flächen-Import (GeoJSON, KML, Shape-ZIP) und Team-Ansicht, in der Kollegen sich live auf der Karte sehen.

- Läuft komplett im Browser (eine Datei: `index.html`), braucht https (z.B. GitHub Pages).
- Eigene Daten liegen im Speicher des Handys. Team-Daten laufen Ende-zu-Ende-verschlüsselt über den
  öffentlichen MQTT-Server `broker.hivemq.com`; der Schlüssel steckt nur im Team-Link.
- Bildschirm und Browser müssen während der Aufzeichnung an bleiben (Web-Apps zeichnen nicht im Hintergrund auf).

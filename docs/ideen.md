# Ideensammlung (Stand 23.12.2026)

Noch nicht gebaut, nur gesammelt.

## Minijobber anfragen (Auftragsplanung)
Beim Erstellen eines Auftrags prüfen, welche Minijobber Zeit haben, und sie automatisch anfragen,
z. B. „Hey, hast du übermorgen Zeit zum Häckseln bei Meyer?“
- **Weg 1 – WhatsApp-Knopf:** öffnet WhatsApp mit fertigem Text je ausgewähltem Minijobber, Chef tippt auf Senden. Kostenlos, sofort machbar. Antworten kommen nur in WhatsApp an.
- **Weg 2 – Anfrage in der App:** Push mit „Ja, hab Zeit“ / „Nein“, Antworten landen direkt beim Auftrag, Zuteilung mit einem Klick. Kostenlos, sofort machbar. Mit Weg 1 kombinierbar.
- **Weg 3 – WhatsApp voll automatisch:** über die WhatsApp Business Platform (Meta): eigene Nummer, Firmenprüfung, freigegebene Vorlagen, Firebase-Bezahlpaket, wenige Cent pro Nachricht. Antworten per Knopf laufen automatisch zurück.
- Datenschutz: Minijobber stimmen einmal der Nutzung ihrer Handynummer zu.

## Chat pro Auftrag – gebaut (Version 44)
Noch offen: Fotos im Chat, Kunde mit im Chat.

- Jeder Auftrag hat einen eigenen Chat für alle zugeteilten Fahrer bzw. Mitarbeiter plus Chef (und Disponent)
- Ersetzt zusätzliche WhatsApp-Gruppen
- Push-Meldung bei neuer Nachricht, ungelesene Nachrichten markiert
- Möglich: Fotos und Standort teilen; Chat bleibt beim Auftrag als Verlauf erhalten
- Offen: Kunde (Kundenzugang) mit im Chat oder nicht

## Fassungsvermögen und automatische Mengenerfassung (Güllefass, Streuer, Anhänger)
- Bei der Maschine ein **Fassungsvermögen** mit Einheit hinterlegen (m³, t, kg), z. B. Güllefass 18,5 m³
- Das GPS-Tracking zählt, wie oft die Maschine bzw. der Fahrer auf die Fläche gefahren ist (Fahrten bzw. Fässer)
- Beim Verlassen oder Abschließen der Fläche fragt die App nach, z. B.: „3 Fass erkannt × 18,5 m³ = 55,5 m³ – stimmt das?“
  - Anzahl änderbar
  - Teilmenge für das erste oder letzte Fass eintragbar
  - Gesamtmenge direkt änderbar
- Die Menge wird als Fuhre auf der Fläche gespeichert und erscheint in der Flächen-Dokumentation, im Lieferschein und in der Rechnung (auch Einheit m³)
- Im Auftrag eine **geplante Menge pro Hektar** angeben (m³/ha, t/ha, kg/ha)
  - Die App zeigt Soll (Fläche × Menge/ha) gegen Ist und wie viele Fässer bzw. Fuhren noch fehlen
- Grenzen: Die Zählung beruht auf dem Handy-GPS im Schlepper. Bei Verschlauchung bzw. Zubringerfässern am Feldrand muss anders gezählt werden (z. B. Fässer am Übergabepunkt).

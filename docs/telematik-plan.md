# Telematik – Plan und Wünsche (Stand 22.12.2026)

Noch nicht gebaut. Gesammelt aus dem Gespräch vom 22.12.2026. Hardware-Angaben und Preise stammen aus einer kurzen Websuche und sind ungeprüft.

## Ziel
- **Schlepper:** Betriebsstunden und Dieselstand automatisch eintragen, beim Auftragsstart und beim Beenden. Der Fahrer kann den Wert noch korrigieren.
- **Mietgeräte ohne Motor** (Anhänger, Anbaugeräte, an Kunden vermietet): erfassen, wo das Gerät war und wie lange es bewegt wurde.
- Unabhängig vom John Deere Operations Center und anderen Hersteller-Portalen: eigene Tracker, eine einzige Anbindung für alle Marken.

## Fuhrpark
- Marken: John Deere, Fendt, CLAAS, New Holland
- Alter: höchstens etwa 10 Jahre

## Hardware (Testkauf zuerst)
| Zweck | Gerät | Preis ca. (ungeprüft) |
|---|---|---|
| Schlepper (Stunden, Diesel, Position) | Teltonika FMC650 | 117–170 € (Lieferbarkeit beim Händler prüfen, ein Treffer nannte „End of Life“) |
| Kabel für John Deere | Y-Durchschleifkabel J1939, 9-polig Deutsch, mit offenem Ende. Grün = Typ II, schwarz = Typ I, Farbe der Dose vorher prüfen | 20–40 € |
| Mietgerät ohne Strom | Teltonika TAT240 (Batterie, IP68, Schraub- oder Magnetbefestigung, Batterie austauschbar, nicht aufladbar) | 87–117 € |
| Eigene Geräte am eigenen Schlepper (optional) | Teltonika EYE Sensor (Bluetooth) | 23–29 € |
| SIM | IoT-/M2M-Daten-SIM | wenige € pro Monat |
| Empfangsdienst | flespi (die App holt die Daten dort ab) | ca. 1–3 € pro Gerät und Monat |

Mögliche Händler:
- https://trackiber.com/en/antirrobo-activos/116-asset-tracker-4g-tat240-ip68-magnetico.html
- https://www.getic.de/product/teltonika-tat240-tracker (deutscher Distributor, Link nicht selbst geprüft)
- https://industry-electronics.com/teltonika/fmc650-tracker-gps-vehicle-lte-lieske_2041011.htm (FMC650, nur Gewerbe)

## Funktionen für die App (Wunschliste)
1. **Automatischer Zählerstand** beim Starten und Beenden eines Einsatzes, als „automatisch“ markiert. Die bestehende Regel „nicht kleiner als der letzte Stand“ bleibt.
2. **Automatischer Dieselstand.** AdBlue weiter von Hand, weil Maschinen ihn oft nicht melden.
3. **Standort aller Maschinen und Geräte** auf der Karte.
4. **Mietgeräte:** Bewegungszeit und Orte pro Mietvorgang. Abrechnung nach Bewegungszeit oder nach Abholung bis Rückgabe. Bewegungszeit ist ein Richtwert, kein Betriebsstundenzähler.
5. **Warnung bei Bewegung ohne Auftrag oder Mietvorgang:** Push-Meldung, auch als Diebstahlschutz.
6. **Hof-Zone:** Bewegung nur innerhalb des Hofs (Waschen, Rangieren) löst keine Warnung aus und wird als „Hofarbeit“ verbucht. Die Warnung kommt erst beim Verlassen des Hofs ohne Auftrag.
7. **Link pro Maschine:** eine reine Ansichtsseite mit Betriebsstunden, aktuellem Standort und laufendem Auftrag. Der Link muss jederzeit sperrbar sein.
8. **Batterie-Warnung** für Batterie-Tracker unter einer Schwelle, z. B. 20 %. Noch prüfen, ob der TAT240 den Batteriestand mitsendet.
9. **Mietauftrag-E-Mails an den Kunden:**
   - beim Anlegen: Maschine und aktueller Stundenstand
   - bei der Rückgabe (Kunde klickt auf „Rückgabe“): Endstand und Dauer bzw. Bewegungszeit

## Nächste Schritte
- [ ] Foto der Diagnosedose am John Deere und das Modell schicken, damit die Kabelpassform geprüft werden kann
- [ ] Gesamtzahl der Maschinen und Mietgeräte nennen
- [ ] Testkauf: 1× FMC650 mit Kabel für den John Deere, 1× TAT240 für ein Mietgerät
- [ ] flespi-Konto anlegen, Tracker einrichten
- [ ] Anbindung in die App bauen (Funktionen 1–3 zuerst, dann 4–9)

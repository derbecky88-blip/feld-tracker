# Rechnungsmodul – Plan und Wünsche (Stand 23.12.2026)

Noch nicht gebaut. Ziel ist eine All-in-One-Lösung: Rechnungen direkt im Feld-Tracker statt in einem separaten Rechnungsprogramm.

## Ablauf
1. Der Auftrag ist fertig und der Kunde hat unterschrieben. Es liegt ein Lieferschein bzw. Bericht vor.
2. Chef oder Büro gibt den Lieferschein frei.
3. Die App erzeugt automatisch einen Rechnungsentwurf. Die Positionen kommen aus dem Lieferschein.
4. Fehlt ein Preis, kommt eine Push-Meldung, z. B. „Preis fehlt: Mähen bei Hof Meyer (€/ha?)“. Der Preis wird eingetippt, wahlweise mit „für diesen Kunden merken“ oder „für alle merken“.
5. Entwurf prüfen und auf „Rechnung erstellen“ klicken. Die Rechnung bekommt eine fortlaufende Nummer und ist danach festgeschrieben, also unveränderbar. Korrekturen gehen nur über Storno und eine neue Rechnung.
6. Die Rechnung wird per E-Mail an den Kunden versendet.

## Abrechnungsarten (alle nötig)
- **Stunden:** €/Std., z. B. Arbeitszeit oder Maschinenstunden
- **Hektar:** €/ha, aus den Flächen bzw. der bearbeiteten Fläche
- **Tonnen:** €/t, aus Fuhren und Mengen
- **Pauschalen:** fester Betrag je Auftrag oder Position, z. B. Anfahrt
- Pro Dienstleistung ein Standardpreis, dazu eigene Preise pro Kunde
- Gemischt innerhalb eines Auftrags möglich, z. B. Hektar plus Anfahrtspauschale plus Material

## Rechnungsformat
- Auswahl **pro Auftrag bzw. Rechnung: ZUGFeRD, XRechnung oder beides**
- Standard-Format in den Einstellungen, zusätzlich ein Standard pro Kunde (z. B. Behörden → XRechnung)
- ZUGFeRD im Profil **EN 16931 (Comfort)**. MINIMUM und BASIC-WL zählen nicht als E-Rechnung.
- PDF und XML immer aus denselben Daten erzeugen, weil bei Abweichungen der XML-Teil gilt (BMF 15.10.2025).
- Vor dem Einsatz mit dem offiziellen KoSIT-Validator prüfen.

## Push-Meldungen (einstellbar)
- **Allgemein in den Einstellungen:** wer Meldungen zu fehlenden Preisen, Freigaben und fertigen Rechnungen bekommt (Chef, Disponent, einzelne Personen)
- **Pro Auftrag** abweichend einstellbar
- Wer die fertige Rechnung „final“ bekommt, wird ebenfalls allgemein und pro Auftrag eingestellt

## Layout-Manager
- Logo (gibt es schon), Briefkopf, Fußzeile mit Bank- und Steuerdaten, Farben
- Textbausteine für Einleitung, Zahlungshinweis und Schlusstext
- Live-Vorschau

## Rechtliche Anforderungen (geprüft nur über Sekundärquellen, Steuerberater muss abnehmen)
- Pflichtangaben nach § 14 Abs. 4 UStG: Name und Anschrift beider Seiten, Steuernummer bzw. USt-IdNr., Datum, fortlaufende Nummer, Menge und Art der Leistung, Leistungszeitpunkt (Monat reicht), Netto, Steuersatz, Steuerbetrag
- Alle Pflichtangaben stehen im XML-Teil
- Rechnung innerhalb von 6 Monaten nach der Leistung ausstellen; Warnung bei nicht abgerechneten Lieferscheinen
- E-Rechnungspflicht beim Ausstellen ab 1.1.2027 bei Vorjahresumsatz über 800.000 €, sonst ab 1.1.2028
- GoBD: Unveränderbarkeit (in der Datenbank kein Ändern und kein Löschen von Rechnungen), Storno statt Überschreiben
- Aufbewahrung 8 Jahre (§ 147 AO). XML im Original genügt (GoBD-Änderung vom 14.07.2025); PDF wird trotzdem mit archiviert.
- Entwurf einer Verfahrensdokumentation mitliefern

## Mit dem Steuerberater klären
- Steuersatz für die Leistungen (bei Lohnarbeiten üblicherweise 19 %)
- Gutschriften und Sonderfälle
- Ob die Archivierung in der Datenbank reicht oder ein DATEV-/Archiv-Export nötig ist

## Weitere Ausbaustufen
- Zahlungsstatus (offen, bezahlt, überfällig), Mahnungen
- Export für den Steuerberater (DATEV)

## Reihenfolge
1. Preisliste (Stunden, Hektar, Tonnen, Pauschalen), Firmendaten, Freigabe des Lieferscheins, automatischer Entwurf, Push bei fehlenden Preisen, Einstellungen für Push-Empfänger
2. Rechnung festschreiben, Nummernkreis, Layout-Manager, PDF
3. ZUGFeRD und XRechnung mit Auswahl pro Auftrag, Prüfung mit dem Validator
4. Zahlungsstatus, Mahnungen, Export

## Offen
- [ ] Welches Rechnungsprogramm wird bisher genutzt? (Nummernkreis fortführen, Kunden und Preise übernehmen)

# Angebote, Lieferscheine, Rechnungen – Plan und Wünsche (Stand 23.12.2026)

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
- **Preis-Reihenfolge:** Kundenpreis vor Standardpreis der Dienstleistung
- **Preisstaffeln:** z. B. bis 10 ha 45 €/ha, ab 10 ha 40 €/ha, ab 50 ha 35 €/ha. Möglich als Standard und pro Kunde, für alle Einheiten (Std., ha, t).

## Angebote
- Angebotstool mit denselben Preisen, Staffeln und Positionen wie die Rechnungen
- Angebot an den Kunden schicken; bei Annahme mit einem Klick daraus einen Auftrag machen
- Angebotsnummern, Gültigkeitsdatum, Status (offen, angenommen, abgelehnt)
- Gleicher Layout-Manager wie bei den Rechnungen

## E-Mail-Versand
- **Angebote, Lieferscheine und Rechnungen** direkt aus der App per E-Mail an den Kunden, mit einem Klick
- **Automatik:** nach der Freigabe automatisch versenden. Einstellbar allgemein, pro Kunde und pro Auftrag, z. B. Lieferschein nach der Unterschrift automatisch, Rechnung nach der Freigabe automatisch.
- Anhang je nach Format: ZUGFeRD-PDF und/oder XRechnung-XML
- Versandprotokoll: wann was an wen ging
- **Stand:** vorbereiten, aber erst später aktivieren (genauso die Kontoverknüpfung).
- **Technik:** Für echten Mailversand braucht es einen kleinen Server-Teil, z. B. die Firebase-Erweiterung „Trigger Email“ mit dem Blaze-Tarif (Abrechnung nach Verbrauch, bei kleinen Mengen meist wenige Cent bis Euro). Dazu die SMTP-Zugangsdaten des eigenen Postfachs, damit die Mails vom eigenen Absender kommen. Die Zugangsdaten trägt der Chef selbst ein, nie im Chat.

## Bankkonto, Zahlungsabgleich und Mahnungen
- **Kontoverknüpfung** mit dem Geschäftskonto, täglicher automatischer Abruf der Umsätze
- **Zahlungsabgleich:** Zahlungseingänge automatisch den offenen Rechnungen zuordnen, über Rechnungsnummer im Verwendungszweck, Betrag und Kunde. Unklare Fälle kommen in eine Liste zum Zuordnen per Hand. Teilzahlungen werden berücksichtigt.
- **Mahnungen:** Bei überfälligen Rechnungen erzeugt die App automatisch Mahnungs-Entwürfe (Stufen einstellbar, z. B. Zahlungserinnerung, 1. Mahnung, 2. Mahnung, mit Tagen nach Fälligkeit). Sie werden **nur freigegeben** und dann per E-Mail an den Kunden geschickt. Push an die eingestellten Empfänger, wenn Mahnungen zur Freigabe bereitliegen.
- Mahngebühren bzw. Verzugszinsen einstellbar. Bei Firmenkunden erlaubt § 288 BGB Verzugszinsen von 9 Prozentpunkten über dem Basiszins und 40 € Pauschale; Höhe und Einsatz mit dem Steuerberater oder Anwalt abstimmen.
- **Anbindung (Stand Websuche, ungeprüft):**
  - GoCardless Bank Account Data nimmt keine neuen Kunden mehr an.
  - **Enable Banking:** „Restricted Production“ ist kostenlos, aber nur für selbst verknüpfte eigene Konten. Das passt für das eigene Geschäftskonto. Erster Kandidat.
  - **finAPI:** etablierter deutscher Anbieter, aber mit monatlicher Lizenz (Angaben zwischen ca. 60 € und 200 €/Monat).
  - Ausweichlösung ohne Anbieter: Kontoauszug als CAMT.053 bzw. CSV aus dem Online-Banking hochladen; die App gleicht dann ab.
  - Braucht ebenfalls den Server-Teil (Firebase Blaze), weil die Bank-Schlüssel nicht in die App gehören. Die Bankfreigabe muss je nach Bank regelmäßig erneuert werden (PSD2, meist alle 90 bis 180 Tage).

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
- Export für den Steuerberater (DATEV-Datei)
- **Direkte DATEV-Schnittstelle** (gewünscht): Rechnungen direkt an DATEV Unternehmen online übermitteln, z. B. über den DATEV-Rechnungsdatenservice. Dafür ist eine Anmeldung als DATEV-Schnittstellenpartner nötig.

## Reihenfolge
1. Preisliste (Stunden, Hektar, Tonnen, Pauschalen, Staffeln, Kundenpreise), Firmendaten, Freigabe des Lieferscheins, automatischer Entwurf, Push bei fehlenden Preisen, Einstellungen für Push-Empfänger
2. Rechnung festschreiben, Nummernkreis, Layout-Manager, PDF
3. ZUGFeRD und XRechnung mit Auswahl pro Auftrag, Prüfung mit dem Validator
4. E-Mail-Versand (per Klick und automatisch nach der Freigabe)
5. Angebotstool
6. Bankverknüpfung, täglicher Zahlungsabgleich, automatische Mahnungs-Entwürfe mit Freigabe
7. Export für den Steuerberater (DATEV-Datei), danach die direkte DATEV-Schnittstelle

## Offen
- [ ] Firebase auf den Blaze-Tarif umstellen und SMTP-Daten des Absender-Postfachs bereithalten (für den E-Mail-Versand)
- [ ] Welches Rechnungsprogramm wird bisher genutzt? (Nummernkreis fortführen, Kunden und Preise übernehmen)

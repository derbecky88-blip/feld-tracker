# Checkliste vor dem finalen Start (Stand 28.12.2026)

Gemerkt für „wenn wir final online gehen“ – aktuell wird noch getestet.

## Sicherheit und Datenschutz
- [ ] Neue `firestore.rules` in der Firebase-Konsole eintragen (Personal, Rechnungen)
- [ ] Zwei-Faktor-Anmeldung für das Google-Konto, dem das Firebase-Projekt gehört
- [ ] Lange, eigene Passwörter für alle Chef-Zugänge
- [ ] Standort der Firestore-Datenbank prüfen (ideal: Europa, z. B. europe-west3)
- [ ] Google-Datenschutzbedingungen (Auftragsverarbeitung) in der Konsole bestätigen
- [ ] Datenschutzhinweis für die Mitarbeiter (GPS, Arbeitszeit, Belege, Dokumente) – Entwurf durch Claude
- [ ] Bei fremden Firmen: AV-Vertrag oder eigenes Firebase-Projekt
- [ ] Claude-Assistent: Anthropic als Auftragsverarbeiter in den Datenschutzhinweis aufnehmen (Daten 30 Tage gespeichert)

## Zu bauen (Claude)
- [ ] Belege und Dokumente nach dem Hochladen versiegeln (Prüfwert, Server lehnt Änderung am Bild ab)
- [ ] Lückenloses Protokoll: wer hat wann was angesehen oder geändert
- [ ] Entwurf Verfahrensdokumentation (ersetzendes Scannen) zum Abstimmen mit dem Steuerberater
- [ ] Push-Meldungen bei geschlossener App (nach Umstellung auf Blaze), inkl. iPhone-Verknüpfung (Web-App-Manifest)

## Rechtliches
- [ ] Steuerberater: Foto-Beleg statt Papier (ersetzendes Scannen) – bis dahin Papierbelege aufheben
- [ ] Aufbewahrung: Buchungsbelege 8 Jahre, Lohnunterlagen 6 Jahre

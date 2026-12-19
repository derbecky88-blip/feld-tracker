# Umstellung auf Firebase (feste Datenbank mit Anmeldung)

Solange `firebase-config.js` nur `window.FT_FIREBASE = null;` enthält, läuft die App wie bisher über den Team-Link (verschlüsselt, ohne Anmeldung). Sobald dort die Firebase-Daten stehen, arbeiten App und Büro mit fester Datenbank, Anmeldung per E-Mail und echten Rollen.

## Was du einmalig einrichtest (ca. 10 Minuten, kostenlos)

1. **Projekt anlegen:** https://console.firebase.google.com → „Projekt hinzufügen“ → Name z. B. `feld-tracker` → Google Analytics ausschalten → Projekt erstellen.
2. **Anmeldung einschalten:** links „Build“ → „Authentication“ → „Jetzt starten“ → bei „E-Mail-Adresse/Passwort“ auf Aktivieren → Speichern.
3. **Datenbank anlegen:** „Build“ → „Firestore Database“ → „Datenbank erstellen“ → Standort **europe-west3 (Frankfurt)** → „Im Produktionsmodus starten“.
4. **Sicherheitsregeln:** in Firestore oben auf „Regeln“ → alles löschen → den Inhalt der Datei `firestore.rules` aus diesem Projekt einfügen → „Veröffentlichen“.
5. **Domain freigeben:** „Authentication“ → „Einstellungen“ → „Autorisierte Domains“ → „Domain hinzufügen“ → `derbecky88-blip.github.io`.
6. **Web-App registrieren:** Zahnrad oben links → „Projekteinstellungen“ → unten bei „Meine Apps“ auf das Symbol `</>` → Name `Feld-Tracker` → „App registrieren“. Es erscheint ein Block `const firebaseConfig = { apiKey: ..., authDomain: ..., projectId: ..., ... }`. **Diesen Block an Claude schicken.** Diese Angaben sind nicht geheim (sie stehen in jeder Web-App); geschützt wird alles über Anmeldung und Regeln.
7. Datenschutz: in den Projekteinstellungen unter „Datenschutz“ den Auftragsverarbeitungsbedingungen (Data Processing Terms) zustimmen.

## Danach

1. **Du zuerst:** App öffnen → „Neues Konto“ → Name, E-Mail, Passwort → „Neues Team gründen (ich bin Chef)“.
2. **Alte Daten übernehmen:** Team → „Bisherige Daten dieses Handys ins neue System hochladen“ (einmal, auf dem Handy mit den meisten Daten).
3. **Mitarbeiter fest anlegen (empfohlen):** Büro → Einstellungen → „Mitarbeiter fest anlegen“ → Name, E-Mail, Rolle → „Mitarbeiter anlegen“. Die Person bekommt eine E-Mail zum Passwort-Setzen, öffnet danach den Einladungs-Link (Team → Link kopieren) und meldet sich mit E-Mail und Passwort an. Eine Freigabe ist nicht nötig.
   **Oder selbst registrieren lassen:** Einladungs-Link schicken; die Person legt ein Konto an und erscheint als „neu“. Du gibst sie frei (Fahrer oder Kolonnenführer). Ohne Freigabe sieht sie nichts.
4. **Büro:** Team → Büro-Link am PC öffnen und mit deinem Konto anmelden. Nur Kolonnenführer/Admins kommen hinein.

## Was sich ändert

- Jeder meldet sich an; Rollen vergibt nur der Chef (nicht mehr selbst wählbar).
- Daten liegen dauerhaft in der Datenbank (EU, Frankfurt), nicht mehr nur auf den Handys.
- **Arbeitszeiten:** jeder Mitarbeiter sieht nur seine eigenen; Kolonnenführer sehen alle. Ein Arbeitstag ist nach dem Feierabend vom Handy aus **nicht mehr änderbar**. Korrekturen macht nur ein Kolonnenführer, jede Korrektur ist ein eigener Eintrag, der **nicht geändert oder gelöscht** werden kann (Änderungsprotokoll); die Kenntnisnahme des Mitarbeiters wird ebenso fest gespeichert.
- Spuren: live die von heute (oder 3/7 Tage, oder aus); die Spuren eines Auftrags werden beim Öffnen des Auftrags geladen (Archiv).
- Kostenloser Tarif (Spark): 50.000 Lesevorgänge und 20.000 Schreibvorgänge pro Tag. Standorte werden deshalb alle 30 Sekunden geteilt. Für ein kleines Team reicht das.

## Noch nicht enthalten

- **Push-Nachrichten bei geschlossener App:** braucht eine Cloud Function und dafür den Blaze-Tarif (Kreditkarte hinterlegen, kleine Teams bleiben meist bei 0 €). Bis dahin kommen Hinweise, wenn die App offen ist oder im Hintergrund läuft, und beim nächsten Öffnen.

## Schnittstelle (für Claude oder andere Programme)

`tools/ftapi.mjs` legt Kunden, Maschinen, Mitarbeiter und Aufträge direkt an und liest Listen aus. Es braucht Node.js 18+ und ein Konto mit Rolle Kolonnenführer/Admin. Empfehlung: ein eigenes Konto nur dafür (z. B. `api@deine-firma.de`), das du jederzeit im Team entfernen kannst.

```
FT_EMAIL=api@firma.de FT_PASSWORD=... FT_TEAM=<Team-ID> node tools/ftapi.mjs hilfe
node tools/ftapi.mjs kunde --name "Hof Meyer" --adresse "Dorfstr. 1, 12345 Feldheim" --tel "0123 456"
node tools/ftapi.mjs maschine --name "Fendt 724"
node tools/ftapi.mjs mitarbeiter --name "Ben" --email ben@firma.de            # Konto + E-Mail zum Passwort-Setzen
node tools/ftapi.mjs auftrag --name "Mähen" --kunde "Hof Meyer" --datum 2026-12-21 --team "Ben,Carl" --flaechen "Am Bach" --maschinen "Fendt 724,Mähwerk" --taetigkeit "Mähen,Schwaden"
node tools/ftapi.mjs import liste.json                                         # viele auf einmal
node tools/ftapi.mjs auftraege                                                 # Liste als JSON
```

Die Team-ID steht im Einladungs-Link hinter `#fb=`.

## Technik

- `src/ftfb.js` → gebündelt nach `vendor/ftfb.js` (Firebase JS SDK 12, esbuild, IIFE). Neu bauen: `npm i firebase esbuild` und `npx esbuild src/ftfb.js --bundle --minify --format=iife --outfile=vendor/ftfb.js`.
- Datenmodell unter `teams/{team}`: `members`, `objs` (Aufträge, Flächen, Kunden, Maschinen, Einsätze, Berichte als JSON), `pos`, `trail`, `tags` (Arbeitstage), `korr` (Korrekturen, nur anlegen), `acks` (Kenntnisnahme, nur anlegen).
- Getestet mit dem Firebase-Emulator (Auth + Firestore) samt Sicherheitsregeln.

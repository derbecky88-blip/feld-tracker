# Claude-Assistent einrichten (Stand 29.12.2026)

Der Knopf ✨ für Chef-Zugänge ist fertig eingebaut, aber ausgeschaltet. Damit er funktioniert, sind vier Schritte nötig.
Alle Schlüssel und Passwörter trägst du **selbst** in die jeweilige Webseite ein – nie in einen Chat oder in eine E-Mail.

## 1. Firebase auf Blaze umstellen
1. https://console.firebase.google.com öffnen → Projekt **feld-tracker** wählen.
2. Unten links beim Tarif **„Spark“** auf **„Upgrade“** klicken → **Blaze** wählen.
3. Rechnungskonto anlegen bzw. wählen (Zahlungsdaten dort direkt bei Google eingeben).
4. Budget-Warnung setzen, z. B. **5 €** (wird beim Upgrade angeboten).

## 2. Claude-Schlüssel holen
1. https://console.anthropic.com öffnen und ein Konto anlegen (Firmen-E-Mail).
2. Unter **Billing** Guthaben aufladen (z. B. 10 €) und unter **Limits** eine monatliche Ausgabengrenze setzen (z. B. 20 €).
3. Unter **API Keys** → **Create Key**, Name „Feld-Tracker“. Den Schlüssel (beginnt mit `sk-ant-…`) kopieren – er wird nur einmal angezeigt.

## 3. Schlüssel bei Google hinterlegen (Secret Manager)
1. https://console.cloud.google.com/security/secret-manager öffnen, oben das Projekt **feld-tracker-98489** wählen.
2. Falls gefragt: **Secret Manager API aktivieren**.
3. **+ Secret erstellen** → Name genau: `ANTHROPIC_API_KEY` → bei „Secret-Wert“ den Schlüssel aus Schritt 2 einfügen → **Erstellen**.

## 4. Server-Funktion hochladen (über GitHub, einmalig)
Die Funktion lädt sich automatisch hoch, sobald GitHub einen Zugang zu Firebase hat:
1. https://console.cloud.google.com/iam-admin/serviceaccounts (Projekt feld-tracker-98489) → **Dienstkonto erstellen**,
   Name „github-deploy“. Rollen: **Firebase Admin**, **Cloud Functions Admin**, **Dienstkontonutzer**,
   **Secret Manager Secret Accessor**, **Artifact Registry Administrator**, **Cloud Build Editor**.
2. Das neue Dienstkonto öffnen → **Schlüssel** → **Schlüssel hinzufügen → Neuen Schlüssel erstellen → JSON**. Eine Datei wird heruntergeladen.
3. https://github.com/derbecky88-blip/feld-tracker/settings/secrets/actions → **New repository secret** →
   Name: `FIREBASE_SERVICE_ACCOUNT`, Wert: den kompletten Inhalt der JSON-Datei → **Add secret**. Die Datei danach löschen.
4. Auf GitHub unter **Actions → Firebase Functions → Run workflow** einmal starten (oder Claude Bescheid geben).

## 5. Einschalten
Büro → **Einstellungen** → **✨ Claude-Assistent** → Haken setzen. Der Knopf erscheint unten rechts – im Büro und auf dem Handy, nur bei Chef-Zugängen.

## Gut zu wissen
- Modell: Claude Opus 5.6. Kosten nach Nutzung, grob 5–15 Cent je normaler Frage; Tageslimit 150 Anfragen je Team.
- Bei jeder Frage gehen die Auftrags-, Einsatz-, Rechnungs-, Auslagen- und Stundendaten der letzten 120 Tage an Anthropic
  (ohne Fotos, Unterschriften und GPS-Spuren). Anthropic speichert sie 30 Tage und trainiert nicht damit.
- Diese Version prüft und wertet aus. Aktionen mit Bestätigung (Entwurf anlegen, Preis eintragen …) folgen.
  Rechnungen festschreiben, stornieren oder löschen macht der Assistent nie.

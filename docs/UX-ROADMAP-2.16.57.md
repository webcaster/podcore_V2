# PodCore v2.16.57 – UX-Roadmap und Umsetzungsnotizen

## Anlass

Für v2.16.57 wurde RØDECaster Studio als Referenz für einen konzentrierten Podcast-Produktionsfluss betrachtet. Übernommen wurden ausschließlich Bedienideen, die ohne KI funktionieren und zu PodCore als Planungs-, Produktions- und Verwaltungsapp passen.

## Beobachtete Referenzideen

- RØDE bündelt den Weg vom Import über die Bearbeitung bis zum Export in einem klaren Ablauf.
- Die Bibliothek trennt Aufnahmen, Personen/Sprecher und lokale Kopien verständlich.
- Mehrspur-Import, Sprecherzuordnung, Versionen/Kompositionen und nicht-destruktives Arbeiten reduzieren Fehler.
- Audio, Transkript und Timeline können getrennt exportiert werden.
- Selten verwendete Werkzeuge liegen in kontextbezogenen Panels statt dauerhaft im Hauptweg.
- Löschen und Wiederherstellen sind als eigener Bibliotheks-Workflow sichtbar.

Quellen: [RØDE Studio](https://studio.rode.com/), [RØDECaster Studio User Guide](https://studio.rode.com/user-guide), [The Editor Window](https://studio.rode.com/user-guide/editor/the-editor-window), [Export & Publish](https://studio.rode.com/user-guide/core-workflows/export-and-publish).

## In PodCore umgesetzt

### 1. Vierstufiger Produktionsfluss auf dem Dashboard

Das persönliche Dashboard zeigt jetzt einen klaren, KI-freien Weg:

1. **Importieren** – Audio und Assets in der Media Library öffnen.
2. **Bearbeiten** – die aktuelle oder zuletzt angelegte Episode öffnen.
3. **Prüfen** – Audio-Abnahme und Medienkontrolle aufrufen.
4. **Veröffentlichen** – Episode, Freigabe und Planung öffnen.

Die bestehenden individuellen Dashboard-Widgets bleiben erhalten. Der neue Ablauf wird wie alle anderen Widgets persönlich sortierbar und ausblendbar.

### 2. Episoden-Editor mit Hauptphasen

Die bisher verfügbaren Detailtabs bleiben vollständig erhalten. Zusätzlich gibt es eine ruhige Hauptnavigation mit vier Phasen:

- Vorbereiten
- Skript
- Produktion
- Veröffentlichen

Ein Klick auf eine Phase öffnet den passenden Detailbereich. Dadurch muss der Nutzer nicht mehr acht gleichrangige Tabs mental sortieren. Spezialfunktionen wie Technik, Werbung, Show-Notes und Abnahme bleiben direkt erreichbar.

### 3. Bewusst nicht übernommen

Nicht umgesetzt werden KI-Transkription, KI-Editierassistent, synthetische Sprachkorrekturen, automatische KI-Reparatur oder KI-gestützte Vorschläge. Ebenfalls unverändert bleiben Rollen, Berechtigungen, Offline-Fähigkeit, Lizenzschutz, Backup-/Wiederherstellung und die App-only-Release-Regeln.

## Sinnvolle nächste Ausbaustufen

- Ein projektbezogener Versionsumschalter für Episode/Audio, der bestehende Originaldateien niemals überschreibt.
- Ein gemeinsamer Exportdialog für Audio, Skript, Untertitel, Audition-Schnittliste und PDF.
- Eine einheitliche Medien-Detailansicht für Sprecher, Qualitätskontrolle, Marker und lokale Kopien.
- Eine konfigurierbare „Arbeitsansicht“, die seltene Bereiche wie Sponsoring oder Administration nur bei Bedarf einblendet.

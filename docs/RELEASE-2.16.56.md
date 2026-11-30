# PodCore v2.16.56 – Bedienungs- und Updateanleitung

## Was ist neu?

PodCore v2.16.56 verbessert die täglichen Editor- und Produktionswege, ohne Rollen, Lizenzschutz, Offlinefähigkeit oder Backupformate neu zu modellieren.

### Episoden-Editor

Änderungen werden nach einer kurzen Schreibpause automatisch gespeichert. Zusätzlich wird beim Wechsel des Browser-Tabs ein Speicherversuch ausgeführt. Ob Änderungen offen sind, gespeichert werden oder bereits gespeichert wurden, bleibt oben im Editor sichtbar. **Speichern** und **Strg/⌘+S** sind weiterhin jederzeit verfügbar.

Wenn der Server während des Speicherns nicht erreichbar ist, bleibt der Status als ungespeichert sichtbar. Bitte die Verbindung prüfen und manuell erneut speichern. Vor dem Verlassen mit offenen Änderungen fragt PodCore weiterhin nach.

### Audio-Editor

Im Audio-Editor stehen neben Punktmarken jetzt **Bereich**-Marker zur Verfügung. Beim Anlegen werden Start und Ende in Sekunden erfasst. Ein Bereich eignet sich für einen Schnittvorschlag, eine Qualitätsprüfung oder eine Übergabe an eine andere Person. Die Audiodatei wird nicht verändert.

Die Exporte übernehmen die Bereichsdauer:

- Schnittliste als PDF: Start, Ende und Dauer.
- Audition-Marker als CSV: Start und Dauer.
- Schnittplan als JSON: `time` und optional `endTime`.

### PDF-Layouts

Die Layout-Auswahl zeigt nun verständlich an, ob Layouts geladen werden, nicht geladen werden konnten oder für den Exporttyp kein eigenes Layout vorhanden ist. In letzterem Fall wird das Standardlayout verwendet. Die Auswahl besitzt außerdem ein zugängliches Formularlabel.

## Update

1. Vor dem Update ein vollständiges ZIP-Backup über **Einstellungen → Speicher & Backup** erstellen.
2. Die alte PodCore-Installation wie gewohnt beenden.
3. Das App-only-ZIP entpacken und die vorhandene Konfiguration beziehungsweise das Datenverzeichnis nach der bestehenden Installationsanleitung übernehmen.
4. PodCore starten und nach der Anmeldung die Versionsnummer **2.16.56** prüfen.
5. Einen kurzen Test durchführen: Episode öffnen, eine ungefährliche Änderung speichern, im Audio-Editor eine Testmarke anlegen und einen PDF-Export starten.

Die Prüfsumme des veröffentlichten App-only-ZIPs liegt als separate `.sha256`-Datei beim Download. WordPress-Dateien, Websitevorlagen, Videos, Lizenzplugin-Dateien und Testdaten gehören nicht in das App-Paket.

## Recherche und Ausblick

Die vollständige fachliche Roadmap mit Quellen steht unter [`docs/UX-ROADMAP-2.16.56.md`](UX-ROADMAP-2.16.56.md). Ein vollständiger PDF/X-Preflight, ein neuer kollaborativer Rich-Text-Editor und ein destruktiver Audioschnitt wurden bewusst nicht in diesen Patch aufgenommen, da sie Datenmodell-, Export- und Abnahmerisiken für ein kleineres Update erzeugen würden.

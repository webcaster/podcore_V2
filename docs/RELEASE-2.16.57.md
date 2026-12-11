# PodCore v2.16.57

## Überblick

Dieses Patch-Update vereinfacht die wichtigsten Produktionswege. Die Gestaltung orientiert sich an aktuellen Podcast-Editor-Konzepten wie einem klaren Import–Bearbeiten–Prüfen–Veröffentlichen-Ablauf. KI-Funktionen wurden ausdrücklich nicht übernommen.

## Neue Bedienung

### Dashboard

Auf dem Dashboard steht der neue Bereich **Dein Produktionsfluss**. Die vier Schritte führen direkt zu den passenden PodCore-Bereichen:

1. **Importieren** öffnet die Media Library für Audio und Assets.
2. **Bearbeiten** öffnet die zuletzt vorhandene Episode oder die Episodenübersicht.
3. **Prüfen** führt zur Audio-Abnahme in der Media Library.
4. **Veröffentlichen** öffnet Episoden, Freigabe und Planung.

Der Produktionsfluss ist ein persönliches Widget. Er kann wie die übrigen Dashboard-Bereiche verschoben oder ausgeblendet werden.

### Episoden-Editor

Der Editor besitzt zusätzlich eine klare Hauptnavigation mit den vier Phasen **Vorbereiten**, **Skript**, **Produktion** und **Veröffentlichen**. Die bisherigen Detailbereiche bleiben vollständig erhalten und sind unter **Details** weiterhin direkt erreichbar.

## Upgrade

1. Vor dem Update ein vollständiges PodCore-Backup erstellen.
2. App beenden.
3. App-only-Paket entpacken und die bestehende Installation nach der bisherigen Installationsanleitung aktualisieren.
4. App starten und einmal vollständig laden.
5. Dashboard öffnen und die persönliche Widget-Anordnung prüfen.

Bestehende Rollen, Rechte, Offline-Daten, Backups und Podcastbereiche bleiben erhalten.

## Prüfung

Die Build- und Versionsprüfung, TypeScript-/Vite-Builds, vorhandene Schutztests und die Laufzeitprüfung werden vor der Veröffentlichung ausgeführt und im Release dokumentiert.

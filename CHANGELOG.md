# PodCore – Release Notes

## v2.16.57 – klarer Produktionsfluss ohne KI

Das Dashboard bietet einen persönlichen Vier-Schritte-Produktionsfluss: **Importieren**, **Bearbeiten**, **Prüfen** und **Veröffentlichen**. Die Schritte führen direkt in die vorhandenen PodCore-Bereiche und ergänzen die bisherigen Schnellaktionen, ohne Rollen, Rechte oder Offline-Funktionen zu verändern.

Der Episoden-Editor besitzt zusätzlich eine Hauptnavigation mit **Vorbereiten**, **Skript**, **Produktion** und **Veröffentlichen**. Die bisherigen Detailtabs bleiben vollständig verfügbar und sind als Detailwerkzeuge klar darunter eingeordnet. So wird der häufige Weg kürzer, ohne die fachlichen Möglichkeiten zu entfernen.

Die Umsetzung orientiert sich an nicht-KI-basierten RØDECaster-Studio-Konzepten wie einem linearen Import-/Bearbeiten-/Prüfen-/Exportfluss, Versionen und klar getrennten Arbeitsbereichen. KI-Transkription, KI-Editierassistent und synthetische Sprachkorrekturen wurden bewusst nicht übernommen. Details und Quellen stehen in [`docs/UX-ROADMAP-2.16.57.md`](docs/UX-ROADMAP-2.16.57.md).

## v2.16.56 – verlässlichere Editoren und Audio-Schnittlisten

Der Episoden-Editor speichert Änderungen nach einer kurzen Schreibpause automatisch. Beim Wechsel des Dokuments in einen Hintergrundtab wird ein zusätzlicher Speicherversuch gestartet. Der sichtbare Status, der manuelle Speichern-Button und Strg/⌘+S bleiben erhalten; eine laufende Speicherung setzt neuere Änderungen nicht fälschlich auf „gespeichert“.

Der Audio-Editor unterstützt jetzt neben Punktmarken auch semantische Bereichsmarker mit Start- und Endzeit. JSON-Schnittplan, Audition-CSV und Schnittlisten-PDF verwenden die Bereichsdauer, während die Audiodatei selbst unverändert bleibt. Die vorhandenen Markerformate bleiben rückwärtskompatibel.

Die PDF-Layout-Auswahl meldet Lade-, Fehler- und Leerzustände verständlich und ist mit einem zugänglichen Label versehen. Die Recherche, Quellen und die Abgrenzung größerer Folgearbeiten stehen in [`docs/UX-ROADMAP-2.16.56.md`](docs/UX-ROADMAP-2.16.56.md).

## v2.16.55 – ruhigeres UI und klarere Orientierung

Die Anwendung zeigt oberhalb von Unterseiten eine kompakte Kontextleiste mit Arbeitsgruppe und aktivem Bereich. Das reduziert den Orientierungsaufwand, ohne eine zweite Navigation einzuführen. Die semantische Disclosure-Navigation bleibt mit `aria-expanded`, `aria-controls` und `aria-current` bedienbar; Menüs werden nicht mit der komplexeren ARIA-Menu-Rolle überladen.

Das Dashboard stellt Schnellaktionen als kurze Arbeitsschritte mit Folgehinweis dar. Die großen, gleichartigen Kacheln wurden zu ruhigeren horizontalen Aktionszeilen umgebaut. Die individuellen Dashboard-Einstellungen für Reihenfolge, Sichtbarkeit, Dichte und Begrüßung bleiben vollständig erhalten.

Karten, Seitenköpfe, Gruppentitel und Kontextinformationen wurden visuell beruhigt: geringere Schatten, nachvollziehbare Abstände, dezente Rahmen und bessere Hover-/Aktivzustände. Die Änderungen folgen Progressive Disclosure: Häufige Kernaktionen bleiben sichtbar, seltene Optionen bleiben in ihren bestehenden Detailbereichen. Fokuszustände und Reduced Motion bleiben unverändert aktiv.

Die recherchierten Quellen und die Abgrenzung der nicht umgesetzten Ideen stehen in [`docs/UX-ROADMAP-2.16.55.md`](docs/UX-ROADMAP-2.16.55.md).

## v2.16.54 – kürzere Arbeitswege und ruhigeres UI

Navigation: Eine Ebene aufklappbarer Arbeitsgruppen, Suche über zugängliche Menüs per Strg/⌘+K, eindeutiger aktiver Menüpunkt und stabile Sidebar-Komponentenidentität statt Remount bei Layout-Updates. Der Inhaltsbereich startet beim Seitenwechsel oben; Browser-Zurück kann die gespeicherte Inhaltsposition wiederherstellen. Berechtigungen, Featureflags und Tutorial-Zielattribute bleiben erhalten; die Zielgruppe einer aktiven Tutorialmarkierung wird geöffnet.

Episoden: Direkteinstiege in Skript und Abnahme, explizit angewendete Suche/Statusfilter, Retry- und Keine-Treffer-Zustände sowie vereinfachter Erstellungsdialog mit Titel als einziger Pflichtangabe. Request-ID- und Submit-Sperren verhindern veraltete Ergebnisse und doppelte Erstellung. Der Editor bietet Fokusmodus, kurz erklärte Arbeitsbereiche, Weiter-Aktionen, kompakte Blockauswahl, Speichern per Strg/⌘+S und PDF-Optionen auf Anfrage. Speicherfehler stoppen den PDF-Export. Änderungen während einer laufenden Speicherung bleiben als offen markiert; feldweises Autosave hebt den Hinweis auf offene Skriptänderungen nicht auf. Skript-Leserechte werden in Feldern und Blockaktionen berücksichtigt.

Audio: Die überarbeitete Marken-/Kommentaransicht ist nun tatsächlich als Standard in der Media Library angebunden. Die erweiterte Regionsansicht und ihre DAW-Exporte bleiben erreichbar. Beschriftete, dauerhaft sichtbare Aktionen, Markensuche, chronologische Reihenfolge, Zeitvalidierung, Fokus-/Tastaturbedienung und sichtbare Speicher-/Ladefehler vereinfachen die Arbeit. Exporte enthalten auch bei gefilterter Ansicht alle Marken und Kommentare. Normale Audio-Ladeabbrüche beim Wechsel der Ansichten erzeugen keine unbehandelten Promise-Fehler mehr.

Design: Ruhigere Kartenflächen ohne flächige Verläufe, geringere Schatten, weniger Hover-Bewegung und bessere Textabstände im Skript. Sidebar-Text-, Suchfeld- und Auswahlfarben werden auf den eigenen Sidebarhintergrund abgestimmt, unabhängig vom Hell-/Dunkeldesign des Hauptbereichs. Bedienhilfe und Wiki-Version wurden aktualisiert.

Bedienung, Update und Prüfumfang: [`docs/RELEASE-2.16.54.md`](docs/RELEASE-2.16.54.md).

## v2.16.53 – stabile Formulare, Sidebar und Tutorials

Die zentrale Modal-Komponente setzt den Fokus bei Formulareingaben nicht mehr bei jedem Zeichen zurück. Ursache waren Inline-`onClose`-Callbacks, die bei jedem Rendern eine neue Funktion erzeugten und dadurch den Fokus-Cleanup erneut auslösten. Der aktuelle Close-Handler wird nun über eine Referenz verwendet; der Effekt bleibt während der Eingabe stabil. Die Dialog-ID für den Titel wird pro Instanz eindeutig erzeugt.

Modalflächen, Eingabefelder und Fokuszustände verwenden ruhigere, themeabhängige Oberflächenfarben. Das gespeicherte helle Nutzerdesign wird beim Auth-Start zuverlässig angewendet; die Theme-Synchronisation vermeidet dabei Eventschleifen. Die Sidebar speichert ihre eigene Scrollposition beim Routing, sodass ein unten liegender Menüpunkt nicht wieder an den Anfang springt.

Die Tutorialführung kann per Escape geschlossen werden, verwendet semantische Schrittüberschriften und kündigt Speicherfehler des Fortschritts direkt in der Aktionsleiste an. Der aktuelle Schritt bleibt offen, statt die Führung unkontrolliert zu beenden. Die recherchierten UX-Empfehlungen zu Dialogfokus, Scrollverhalten, Kontrast, Dashboard-Zuständen und Tutorialführung sind in [`docs/UX-ROADMAP-2.16.53.md`](docs/UX-ROADMAP-2.16.53.md) dokumentiert.

Die vollständige Release-Anleitung steht unter [`docs/RELEASE-2.16.53.md`](docs/RELEASE-2.16.53.md).

## v2.16.52 – freundlichere Bedienung und UX-Härtung

Die Benutzeroberfläche wurde in zentralen Bedienpfaden freundlicher und zuverlässiger gestaltet. Hell- und Dunkeldesign verwenden kontraststärkere Sekundär- und Metatexte; primäre Buttons behalten auch beim Hover eine lesbare Farbkombination. Ein globaler `:focus-visible`-Ring macht Tastaturfokus in Navigation, Formularen und Buttons sichtbar. Bei aktivierter Systemeinstellung für reduzierte Bewegung werden unnötige Animationen und Übergänge minimiert.

Modale Dialoge führen den Fokus in den Dialog, halten die Tab-Navigation innerhalb des Dialogs, reagieren auf Escape und geben den Fokus beim Schließen zurück. Das mobile Hauptmenü hat einen sichtbaren Schließen-Button, zugängliche Zustandsbeschriftungen, Escape-Unterstützung und Fokusführung. Toasts melden Status und Fehler über `role`/`aria-live`; der Schließen-Button besitzt einen zugänglichen Namen.

Tutorialfehler werden nicht mehr als leere Tutorialliste dargestellt. Das Tutorialpanel bietet bei Ladefehlern eine verständliche Meldung und **Erneut laden**; bei erfolgloser Suche kann die Suche direkt gelöscht werden. Im Dashboard werden leere Schnellzugriffe ausgeblendet und ausstehende Freigaben auch dann erreichbar gemacht, wenn das Widget zuvor verborgen wurde.

Die vollständige Release-Anleitung steht unter [`docs/RELEASE-2.16.52.md`](docs/RELEASE-2.16.52.md).

## v2.16.51 – Sicherheits-Härtung nach PHP2Shell

PodCore selbst ist als Node.js-/Express-Anwendung nicht direkt von PHP2Shell betroffen, weil der App-Server keinen PHP-Interpreter verwendet. Die Betriebsdokumentation erklärt nun ausdrücklich, dass WordPress-, PHP-FPM-, Apache- oder andere PHP-Dienste auf demselben System separat gepatcht oder bis dahin isoliert werden müssen.

Der PodCore-Server erlaubt fremde CORS-Ursprünge nicht mehr pauschal. JSON- und URL-encoded-Anfragen besitzen kleinere globale Größenlimits, Multipart-Uploads zusätzliche Grenzen für Dateien, Felder und Teile. Der öffentliche Health-Endpunkt gibt keine Datenpfade, Netzwerkadressen oder Portinformationen mehr aus. Express entfernt den `X-Powered-By`-Hinweis, und der Standard-Login wird nur im Nicht-Produktionsmodus protokolliert.

Die vollständige Sicherheitsinformation steht unter [`docs/SECURITY-PHP2SHELL.md`](docs/SECURITY-PHP2SHELL.md).

## v2.16.50 – Hell-Design-Fix für Sprachwechsel und Eingabefelder

Beim Wechsel zwischen Deutsch und Englisch sowie beim Fokus auf Eingabefelder konnten im hellen Design dunkle Fallback-Flächen erscheinen. Ursache war, dass die Anwendung beim Anwenden des persönlichen Nutzerprofils die Grundfarben der aktiven Palette entfernte. Diese Grundfarben bleiben nun erhalten; nur echte persönliche Überschreibungen werden zurückgesetzt.

Zusätzlich besitzt das helle Design einen eigenen Fokusfarbwert (`obsidian-750`). Dadurch bleiben Eingabefelder, Selects und Textareas beim Hover und Fokus hell, lesbar und farblich konsistent. Feste dunkle `color-scheme`-Vorgaben für Selects und Textareas wurden entfernt.

Die vollständige Release-Anleitung steht unter [`docs/RELEASE-2.16.50.md`](docs/RELEASE-2.16.50.md).

## v2.16.49 – persönliches Hell-/Dunkeldesign und zugängliche Einstellungen

Jeder angemeldete Nutzer kann unter **Einstellungen → Mein Design** unabhängig von anderen Konten zwischen hellem und dunklem Design wechseln. Die Auswahl wird serverseitig im persönlichen Benutzerprofil gespeichert und beim nächsten Login wieder angewendet. Die Vorschau wird beim Umschalten nicht mehr durch den zuvor gespeicherten Modus überschrieben.

Die Profil- und Designbereiche der Einstellungen sind jetzt für alle angemeldeten Nutzer erreichbar. Globale Podcast-, Speicher-, Update- und Systembereiche bleiben weiterhin durch die vorhandenen Administrationsrechte geschützt. Native Eingabefelder erzwingen nicht mehr grundsätzlich das dunkle Browser-Farbschema. Die Theme-Schaltflächen melden ihren Auswahlstatus zusätzlich barriereärmer über `aria-pressed`.

Die UX-Prüfung hat weitere mögliche Verbesserungen für Navigation, Aktionsleisten, leere Zustände und mobile Bereichsführung dokumentiert. Diese Änderungen werden erst nach gesonderter Freigabe umgesetzt.

Die vollständige Release-Anleitung steht unter [`docs/RELEASE-2.16.49.md`](docs/RELEASE-2.16.49.md).

## v2.16.48 – mobile Tutorialführung und Wiki-Vervollständigung

Die Tutorialkarte nutzt auf kleinen Bildschirmen einen eigenen scrollbaren Inhaltsbereich für Screenshot, Erklärung und Markierungen. Die Fortschritts- und Aktionsleiste ist davon getrennt, bleibt sichtbar und behandelt Touch-Eingaben für **Zurück**, **Wiki**, **Überspringen**, **Zum Bereich**, **Weiter** und **Abschließen** zuverlässig. Die Karte wird auf Mobilgeräten bewusst kompakt am unteren Rand dargestellt, sodass ein Klickziel oberhalb sichtbar und erreichbar bleibt.

Das Wiki erklärt den mobilen Tutorialablauf, die Verwendung von Markierungen und Klickzielen sowie die sichere Wiederherstellung aus ZIP-Vollbackups. Die Exportübersicht unterscheidet nun JSON-Teilexporte von vollständigen ZIP-Archiven; die Backup-Anleitung dokumentiert Vorschau, Integritätsprüfung, Vorab-Sicherung, Aufbewahrung und Legacy-JSON-Verhalten.

## v2.16.47 – vollständige ZIP-Backups und sichere Wiederherstellung

PodCore erstellt vollständige Sicherungen jetzt als ZIP-Archiv im Format `podcore-backup` v4.0.0. Fach- und Konfigurationsdaten werden gemeinsam mit Medien, Ideenmappe-Uploads, Brandingbildern und Sponsorlogos exportiert. Das Manifest dokumentiert Tabellen, Dateien und SHA-256-Prüfsummen. Bei der Wiederherstellung prüft PodCore Archivstruktur, erlaubte Zielpfade und Dateiintegrität vor der Datenübernahme, erstellt zuvor eine lokale Rückfallsicherung und lehnt beschädigte Archive ohne stillen Teilimport ab. Ältere JSON-Backups bleiben mit sichtbarem Legacy-Hinweis importierbar.

## v2.16.35 – Add-on für mehrere Podcasts

PodCore kann jetzt mehrere Podcast-Profile innerhalb einer Installation verwalten. Berechtigte Nutzer legen Profile an, bearbeiten Stammdaten, wählen das aktive Profil und entfernen Profile nach einer Sicherheitsabfrage. Die Daten werden in den bestehenden geschützten App-Einstellungen gespeichert; eine Datenbankmigration ist nicht erforderlich.

Die vollständige Bedien- und Upgrade-Anleitung steht unter [`docs/RELEASE-2.16.35.md`](docs/RELEASE-2.16.35.md).

## v2.16.26 – Korrigiertes WordPress-Plugin-Paket

Das WordPress-Plugin wurde als Version **1.0.1** neu paketiert. Der Pluginordner liegt jetzt direkt auf der ZIP-Wurzelebene, sodass WordPress die Datei `podcore-licensing/podcore-licensing.php` beim Hochladen erkennt. Das PodCore-Anwendungsrelease ist auf **2.16.26** fortgeschrieben. Die korrigierte Installationsdatei wird im neuen GitHub-Release bereitgestellt.

## v2.16.25 – Eigene WooCommerce-Lizenzplattform und Offline-Lizenznachweis

PodCore 2.16.25 ergänzt eine eigene WordPress-/WooCommerce-Lizenzplattform. Das begleitende Plugin unterstützt Monatsabo, Jahresabo und Sonderabo, erzeugt Lizenzcodes, verarbeitet Subscription-Verlängerungen und signiert Lizenzdokumente mit Ed25519. PodCore kann Lizenzdokumente offline importieren und den aktuellen Lizenznachweis als PDF exportieren.

| Bereich | Änderung |
|---|---|
| WordPress-Plugin | Eigenständiges Plugin unter `wordpress-plugin/podcore-licensing` mit REST-API und WooCommerce-Integration. |
| Tarifmodelle | Monatsabo mit 30 Tagen, Jahresabo mit 365 Tagen und frei konfigurierbares Sonderabo. |
| Code-Generator | Manuelle Ausgabe von Lizenzschlüsseln unter **WooCommerce → PodCore-Lizenzen**. |
| Offlineprüfung | Ed25519-signierte JSON-Dokumente werden in PodCore lokal auf Signatur, Status und Ablauf geprüft. |
| PDF-Export | Lizenznachweis über **Einstellungen → Lizenzierung → Lizenz-PDF**. |
| Qualitätssicherung | Client- und Server-Build, PHP-Lint sowie reproduzierbarer Ed25519-Signaturtest erfolgreich ausgeführt. |

Die vollständige Anleitung steht unter [`docs/WORDPRESS-LICENSE-PLUGIN.md`](docs/WORDPRESS-LICENSE-PLUGIN.md).

## v2.14.10 – Plattformunabhängige PDF-Schriften und Fragenbibliothek

Version **2.14.10** stabilisiert alle PDF-Exporte durch mitgelieferte DejaVu-Schriften. Dadurch hängt die Ausgabe nicht mehr von installierten Systemschriften auf macOS, Windows oder Linux ab. Historische, ungültige Schriftbezeichnungen werden sicher auf gültige PDF-Schriften abgebildet; eine defensive Fallback-Logik verhindert zudem, dass ein einzelnes Layout einen Export wegen einer fehlenden Schrift abbricht. Die PDF-Texte bereinigen fehlerhaft doppelt kodierte UTF-8-Zeichen, damit insbesondere **ä, ö, ü, Ä, Ö, Ü und ß** korrekt dargestellt werden.

| Bereich | Änderung |
|---|---|
| PDF-Schriften | Alle PDF-Erzeugungspfade registrieren vor dem ersten Rendern die gebündelten DejaVu-Schriften. Dadurch funktionieren Layout-Schriften ohne externe Betriebssystem-Abhängigkeit. |
| Fehlertoleranz | Historische Namen wie `Times-Roman-Bold` sowie ungültige Varianten werden auf gültige PDFKit-Schriften aufgelöst. Ein sicherer Fallback verhindert Exportabbrüche bei nicht verfügbaren Layoutschriftarten. |
| Sonderzeichen | Der PDF-Textdurchlauf normalisiert typische doppelt kodierte UTF-8-Eingaben. Texte wie **„GesprÄch“** werden als **„Gespräch“** ausgegeben; deutsche Sonderzeichen bleiben lesbar. |
| Layout-Manager | DejaVu Sans, DejaVu Serif und DejaVu Sans Mono stehen als mitgelieferte Unicode-Schriften bereit. Zusätzlich sind Blocksatz beziehungsweise linksbündiger Text sowie Akzent-, Flächen- und Minimalüberschriften konfigurierbar. |
| Fragenbibliothek | Der bisherige **„Allgemeine Fragen-Pool“** heißt jetzt **„Fragenbibliothek“**. Die Bezeichnung ist in RedaktionsHub, PDF-Export und Layoutverwaltung vereinheitlicht. |
| Sortierung und Reihenfolge | Themen nutzen eine natürliche deutsche Sortierung, sodass beispielsweise **„2. Thema“** vor **„10. Thema“** steht. Innerhalb eines Themas können Fragen im manuellen Modus per Auf-/Ab-Aktion dauerhaft umsortiert werden. |
| Themenpflege | Themen lassen sich direkt in der Fragenbibliothek umbenennen. Neue Fragen werden am Ende ihres Themas eingefügt; beim Themenwechsel stehen sie am Ende des neuen Themas. |
| Qualitätssicherung | Der vollständige Produktions-Build und ein isolierter Ende-zu-Ende-Test prüfen zusätzlich PDF-Antworten, Sonderzeichen sowie die persistente Umordnung der Fragenbibliothek. |

### Aktualisierung

Ab einer bestehenden Installation von PodCore **2.14.3 oder neuer** kann das Release-ZIP über **Einstellungen → App-Update** verifiziert eingespielt werden. Erstellen Sie vorher ein Vollbackup des persistenten Datenverzeichnisses. Für v2.14.10 sind keine manuellen SQL-Schritte erforderlich; die Schriften werden mit dem Release-Paket ausgeliefert. Die vollständige Installations-, Bedien-, Prüf- und Rückfallanleitung befindet sich unter [`docs/UPDATE-2.14.10.md`](docs/UPDATE-2.14.10.md).

## v2.14.9 – Verlässliche Interview-Fertigstellung, transparente Speicherung und bereinigte Staffelplanung

Version **2.14.9** vereinheitlicht den Abschluss einer Episode rund um Interview-Blöcke. Unabhängig davon, ob eine Episode aus einer Ideenmappe entsteht oder manuell angelegt wird, stehen jetzt dieselbe Partnerauswahl, die Übernahme zugehöriger Fragen, direkte manuelle Fragen und nachvollziehbare Freigaben bereit. Die Anwendung macht zudem Datenbank, Datenordner, Medienablage und Sicherungen transparent sichtbar. Verwaiste Staffelplan-Positionen lassen sich nach dem Löschen einer Episode wieder zuverlässig entfernen.

| Bereich | Änderung |
|---|---|
| Einheitlicher Interview-Block | Die Aktionen **„+ Interview“** und **„Interview-Fragen“** erzeugen denselben strukturierten Block. Beide Wege bieten Partnerauswahl, Fragenübernahme und Bearbeitung. |
| Partner und Fragen | Ein ausgewählter Interview-Partner übergibt seine Fragen mit Quellenbezug, Freigabestatus und Antwortzeit in die Episode. Dies gilt für Ideenmappen- und manuell erstellte Folgen. |
| Manuelle Fragen | Manuelle Fragen lassen sich im Block direkt eingeben, bearbeiten, zentral im RedaktionsHub speichern und anschließend erneut verwenden. |
| Fragen-Sortierung | Fragen eines Interview-Partners können im Editor sichtbar umsortiert werden; die Reihenfolge bleibt nach dem Speichern und Neuladen erhalten. |
| Fragenfreigabe | Für gespeicherte Interview-Fragen kann im RedaktionsHub und direkt im Episoden-Editor eine Freigabe angefordert werden. Der Status unterscheidet offen, angefragt, freigegeben und abgelehnt. |
| Fertigstellungscheck | Die Episodenfreigabe weist klar auf fehlende Partner, offene Fragen oder notwendige noch nicht freigegebene Fragen hin und verhindert einen unvollständigen Abschluss. |
| Staffelplan-Löschung | Beim Löschen einer Episode werden verknüpfte Staffelplan-Positionen und Ideen wieder freigegeben. Bereits mit älteren Versionen entstandene verwaiste Planpositionen können nachträglich gelöscht werden. |
| Datenbankstatus | Administration zeigt die tatsächlich aktive Datenbank, Datenbankdatei, Datenordner, Medienablage und eine komprimierte Bestandsübersicht an. |
| SQLite und MySQL/MariaDB | SQLite bleibt der aktive Standardbetrieb. Die Administration bietet eine klar abgegrenzte, testbare und gesicherte **Datenkopie** nach MySQL/MariaDB; eine scheinbare Laufzeitumstellung wird nicht mehr suggeriert. |
| Datenspeicher | **Branding & Backup → Speicher** zeigt Betriebsdaten, Medien, Sicherungen und das aktive Medienziel getrennt an. Lokale Pfade lassen sich vor dem Speichern testen; nicht verfügbare SFTP/SSH-Speicherung ist sichtbar deaktiviert. |
| Qualitätssicherung | Produktions-Build, isolierter API-Ende-zu-Ende-Test, visuelle Editorprüfung, Persistenzprüfung, Datenbankstatus, lokaler Speichertest und Staffelplan-Löschung wurden erfolgreich durchgeführt. |

### Aktualisierung

Ab einer bestehenden Installation von PodCore **2.14.3 oder neuer** kann das Release-ZIP über **Einstellungen → App-Update** verifiziert eingespielt werden. Erstellen Sie vorher ein Vollbackup des persistenten Datenverzeichnisses. Für v2.14.9 sind keine manuellen SQL-Schritte erforderlich; die zusätzlichen Freigabemetadaten werden beim Serverstart abwärtskompatibel und idempotent ergänzt. Die vollständige Installations-, Bedien-, Prüf- und Rückfallanleitung befindet sich unter [`docs/UPDATE-2.14.9.md`](docs/UPDATE-2.14.9.md).

## v2.14.8 – Stabile PDF-Unterlagen, wiederherstellbare Ideenmappen und vollständige Episodenarchive

Version **2.14.8** stabilisiert die PDF- und Archivierungsabläufe des RedaktionsHub. Der allgemeine Fragen-Pool bleibt auch bei langen Fragen vollständig lesbar, Interview-Partner erhalten persönliche Unterlagen mit Anschreiben, und archivierte Episoden können als nachvollziehbare ZIP-Archivmappe abgelegt werden. Ergänzend schützt ein Papierkorb versehentlich gelöschte Ideenmappen und die Fragenverwaltung einer Ideenmappe beschränkt ihre Partnerauswahl auf den jeweils passenden Folgenkontext.

| Bereich | Änderung |
|---|---|
| Fragen-Pool-PDF | Der Export berechnet den Platz für einen vollständigen Fragenblock vor dem Seitenwechsel. Frage, Kategorie und Hintergrundinfo werden nicht mehr abgeschnitten oder unlesbar getrennt. |
| Fragen-Pool-Themen | Themen im allgemeinen Pool können umbenannt werden. Die Gruppierung bleibt dadurch ohne manuelle Einzelbearbeitung übersichtlich. |
| Persönliche Interview-PDF | Für einzelne Interview-Partner steht ein persönliches Dokument mit Anschreiben und den zugehörigen Fragen zur Verfügung. |
| Ideenmappen-Papierkorb | Das Löschen einer Ideenmappe erfolgt als Soft-Delete. Die Idee bleibt im Papierkorb verfügbar und kann wiederhergestellt werden. |
| Ideenmappen-Partnerfilter | Die Fragenverwaltung lädt nur Partner, die der gerade geöffneten Ideenmappe zugeordnet sind. |
| Staffelplan-PDF | Das moderne Staffelplan-Layout trennt Logo und Überschrift im Kopfbereich, sodass keine Überlappung mehr entsteht. |
| ZIP-Archivmappe | Archivierte Episoden können als ZIP mit lesbarer Übersicht, Manifest, Episoden-, Ideen-, Interview-, Sponsoring-, Medien- und Workflow-Daten sowie verfügbaren lokalen Dateien heruntergeladen werden. |
| Qualitätssicherung | Produktions-Build sowie Ende-zu-Ende-Tests für Papierkorb und Wiederherstellung, Partnerfilter, persönliche Interview-PDF, Fragen-Pool-Themenumbenennung, mehrseitige Fragen-Pool-PDF, Staffelplan-PDF und Archivmappe wurden erfolgreich durchgeführt. |

### Aktualisierung

Ab einer bestehenden Installation von PodCore **2.14.3 oder neuer** kann das Release-ZIP über **Einstellungen → App-Update** verifiziert eingespielt werden. Erstellen Sie vorher ein Vollbackup des persistenten Datenverzeichnisses. Für dieses Wartungsrelease sind keine manuellen Datenbankeingriffe erforderlich; vorhandene Migrationen werden beim Serverstart weiterhin idempotent geprüft. Die vollständige Installations-, Bedien-, Prüf- und Rückfallanleitung befindet sich unter [`docs/UPDATE-2.14.8.md`](docs/UPDATE-2.14.8.md).

## v2.14.7 – Verifizierter Ideenmappen-Workflow, Redaktions- und Sponsoring-Optimierungen

Version **2.14.7** konsolidiert die angeforderten Hotfixes und erweitert den strategischen Produktionsablauf verbindlich: Aus einer strategischen Planposition wird zuerst eine Ideenmappe als redaktionelle Sammelstelle erzeugt. Eine Episode entsteht erst anschließend aus dieser vorbereiteten Ideenmappe. Der Release enthält zudem eine geprüfte Verbesserung der Staffelplan-PDF, des Episoden-Editors, der Interview-Verwaltung und der Sponsor-Verträge.

| Bereich | Änderung |
|---|---|
| Strategische Staffelplanung | Planpositionen führen jetzt zuerst in eine Ideenmappe; erst aus dieser Ideenmappe wird eine Episode erzeugt. Der Übergang bleibt gegen Doppelanlage abgesichert und übernimmt die Staffelverknüpfung. |
| Flexible Folgennummer | Die Folgennummer ist optional und akzeptiert ausdrücklich **0** für Pilot-, Trailer- oder Sonderfolgen. Sie ist von der Planposition getrennt und wird bis in die erzeugte Episode übernommen. |
| Ideenmappe als Produktionsgrundlage | Staffelziel, Titel, Zusammenfassung, Themen, Schwerpunkte, Termin, Notizen und zugeordnete Interview-Partner werden in der Ideenmappe als Ausgangspunkt der weiteren Folgenarbeit gesammelt. |
| Staffelplan-PDF | Der neue Exporttyp **„Staffelplanung Modern“** ist in Layoutverwaltung und Exportdialog verfügbar. Das Querformat-PDF enthält eine kompakte Staffel-Übersicht und klar abgegrenzte Informationskarten; Dokumenttitel bleiben individuell anpassbar. |
| Episoden-Editor | Medien-Upload startet eingeklappt. Kommentare & Feedback sowie Versionsverlauf sind als einklappbare Seitenbereiche umgesetzt. Verknüpfte Ideenmappen werden sichtbar ausgewiesen. |
| Interview-Partner im Editor | Partner werden im Ideenmappen-Kontext gefiltert. Neue Partner aus dem Editor werden zuverlässig mit der verknüpften Ideenmappe gespeichert und erscheinen anschließend direkt in der gefilterten Auswahl. |
| Interview-Verwaltung | Partnerstatus ist sichtbar und bearbeitbar. Partnerfragen lassen sich sortieren sowie einzeln in den allgemeinen Fragen-Pool übernehmen. Themenbereiche im Pool sind einklappbar. |
| Sponsoring | Bei einer Sponsor-Neuanlage mit vollständig angegebener Laufzeit wird automatisch ein **Erstvertrag** erzeugt und in der bestehenden Vertragsverwaltung angezeigt. |
| Vollständigkeit | Fragen-Pool-PDF, Backup-Erweiterung und Firmenanzeige in der Sponsorenübersicht aus den vorherigen Hotfixes bleiben Bestandteil des geprüften Standes. |
| Qualitätssicherung | Produktions-Build, Login, Ideenmappe-zuerst-Ablauf, Folge 0, Folgenerstellung, Editor-Integration, Partnerzuordnung, Status, Fragen-Archivierung, Themenansicht, Erstvertrag und Staffelplan-PDF wurden lokal funktional geprüft. |

### Aktualisierung

Ab einer bestehenden Installation von PodCore **2.14.3 oder neuer** kann das Release-ZIP über **Einstellungen → App-Update** verifiziert eingespielt werden. Erstellen Sie vorher ein Vollbackup des persistenten Datenverzeichnisses. Die Datenbankergänzungen für Folgennummern und Interviewstatus werden beim ersten Serverstart automatisch und idempotent ausgeführt. Eine vollständige Installations-, Bedien-, Prüf- und Rückfallanleitung befindet sich unter [`docs/UPDATE-2.14.7.md`](docs/UPDATE-2.14.7.md).

## v2.14.4 – Strategische Staffelplanung, Editorübergang und Rollenrechte

Version **2.14.4** führt eine strategische Planungsebene für ganze Podcast-Staffeln ein. Redaktionsteams können Reihenfolge, Alternativen, Themen, Formate, Schwerpunkte und Partner vor der operativen Produktion festlegen. Bestätigte Planpositionen werden ohne doppelte Datenerfassung in eine Ideenmappe und anschließend in den Episoden-Editor überführt. Der neue Ablauf ist berechtigt, idempotent, PDF-exportierbar und über Rücknavigation mit der strategischen Quelle verbunden.

| Bereich | Änderung |
|---|---|
| Strategische Staffelplanung | Neuer Tab **RedaktionsHub → Staffelplanung** mit Staffelziel, geordneter Folgenliste, Alternativen, Themen, Formaten, Priorität, Status, Zielterminen, Schwerpunkten, Partnern und internen Notizen. |
| Staffeleinstieg | Die bestehende Staffelverwaltung erhält **Planung öffnen**. Der Link öffnet den passenden Staffelkontext im RedaktionsHub, ohne eine weitere Hauptnavigation einzuführen. |
| Reihenfolge und Alternativen | Planpositionen werden getrennt als verbindliche Reihenfolge oder Reserve verwaltet und können fortlaufend aktualisiert sowie umsortiert werden. |
| Partnerübernahme | Mehrere vorgemerkte Gesprächspartner können inklusive Rolle und Bestätigungsstatus einer Planposition zugeordnet werden. Eine additive Zuordnungstabelle vermeidet, dass bestehende Ideen-Partnerbeziehungen überschrieben oder verschoben werden. |
| Übergang in den Episoden-Editor | **Im Episoden-Editor weiterarbeiten** legt atomar eine Ideenmappe und eine Staffel-Episode an oder verwendet vorhandene Verknüpfungen wieder. Titel, Beschreibung, Themen, Priorität, Schwerpunkte, Notizen und Partner stehen anschließend über den bestehenden Ideenpfad im Editor zur Verfügung. |
| Duplikatschutz | Der Editorübergang ist idempotent: Wiederholtes Ausführen öffnet dieselbe verknüpfte Episode statt weitere Ideen oder Episoden zu erzeugen. |
| Editor-Rücknavigation | Verknüpfte Episoden zeigen ein Hinweisfeld zur strategischen Staffelplanung und führen über **Zurück zur Planung** oder den Zurück-Pfeil in den passenden RedaktionsHub-Kontext. |
| Staffelplan-PDF | Strategische Planung kann mit individuellem Dokumenttitel und vorhandenem Episoden-CI-Layout als mehrseitige PDF inklusive Reihenfolge, Alternativen, Metadaten, Partnern und Notizen exportiert werden. |
| Neue Rechte | `canViewSeasonPlanning`, `canEditSeasonPlanning`, `canExportSeasonPlanning` und `canTransitionSeasonPlanningToEpisode` steuern Lesen, Bearbeiten, Export und Übergabe getrennt auf Client und Server. |
| Rollenmatrix | Administration und Redaktion erhalten alle Staffelplan-Rechte; Moderation darf lesen und exportieren; Produktion erhält keinen Zugang zur strategischen Planung. Einzelne Benutzerrechte bleiben gezielte Überschreibungen. |
| Rechtevererbung | Bestehende individuelle Benutzerkonfigurationen erben neue Rollenrechte, ohne ausdrücklich gesetzte Sperren zu verlieren. Dadurch bleiben eingeschränkte Konten auch nach der Migration kontrolliert. |
| Datenbank | Die Tabellen für Planpositionen, Planpartner, Staffelziel und Rückverknüpfungen zu Idee und Episode werden beim Start automatisch und idempotent ergänzt. |
| Qualitätssicherung | Server- und Client-Build, isolierter End-to-End-Test mit Planposition, Aktualisierung, PDF, atomarem Editorübergang, Duplikatschutz, Moderations- und Produktionsrechten, Rechtevererbung sowie individueller Sperre wurden erfolgreich durchgeführt. |

### Aktualisierung

Sichern Sie vor dem Update das persistente PodCore-Datenverzeichnis. Ab laufender Version **2.14.3** kann **PodCore-v2.14.4.zip** über **Einstellungen → App-Update** verifiziert eingespielt werden. Bei einer manuellen Aktualisierung installieren Sie Root-, Client- und Server-Abhängigkeiten mit den jeweiligen Lockdateien und erstellen anschließend den Produktions-Build. Die Datenbankmigration für die strategische Staffelplanung erfolgt beim Serverstart automatisch. Die vollständige Bedien-, Rollen-, PDF-, Prüf- und Rückfallanleitung steht unter [`docs/UPDATE-2.14.4.md`](docs/UPDATE-2.14.4.md).

## v2.14.3 – Verifiziertes App-Update, allgemeiner Fragen-Pool und robuste Buchungs-PDFs

Version **2.14.3** behebt den Fehler, bei dem ein eingespieltes ZIP als erfolgreich gemeldet wurde, obwohl die laufende Anwendung nicht auf die neue Version wechselte. Der Updatepfad prüft und baut Pakete nun vorab im Staging, installiert Laufzeitabhängigkeiten nicht interaktiv, sichert den vorherigen Programmstand, übernimmt Dateien rollbackfähig und bestätigt den Erfolg erst nach einem echten Prozessneustart mit der erwarteten Zielversion. Zusätzlich erhält der RedaktionsHub einen allgemeinen Fragen-Pool; Sponsor-Buchungsbestätigungen werden layouttreu und zuverlässig über mehrere Seiten ausgegeben.

| Bereich | Änderung |
|---|---|
| ZIP-Update | Der in 2.14.2 und älteren Versionen enthaltene Handler kann sich wegen der fehlerhaften Anwendungswurzel nicht zuverlässig selbst ersetzen; 2.14.3 wird deshalb einmalig manuell installiert. Ab laufender Version 2.14.3 bleiben Upload und Prüfung getrennt, bevor Archivstruktur, Paketversionen und Buildfähigkeit im Staging verifiziert werden. |
| Installation im Updateprozess | Root-, Client- und Server-Abhängigkeiten werden mit `CI=true` nicht interaktiv installiert. Der Server verwendet einen eigenen pnpm-Workspace und eine synchronisierte Lockdatei einschließlich `ws` und `@types/ws`. |
| Sicherung und Rollback | Vor dem Dateiaustausch wird der bisherige Programmstand gesichert. Fehler bei Übernahme, Installation oder Verifikation lösen den Rückfall auf diesen Stand aus; temporäre ZIP- und Staging-Dateien werden bereinigt. |
| Neustart und Abschlusskontrolle | Der Serverprozess wird nach erfolgreicher Übernahme wirklich ersetzt. PodCore fragt den Status nach dem Verbindungswechsel erneut ab und bestätigt den Abschluss erst, wenn der neue Prozess erreichbar ist und die Zielversion meldet. |
| Update-Oberfläche | Die alte Admin-Installation mit verfrühter Erfolgsmeldung wurde aus der Oberfläche entfernt. Die Administrationskarte führt direkt zu **Einstellungen → App-Update**, sodass nur noch der verifizierte ZIP-Pfad angeboten wird. |
| Allgemeiner Fragen-Pool | Wiederverwendbare Interviewfragen können thematisch gruppiert erstellt, gesucht, gefiltert, bearbeitet, kopiert, ausgewählt, zugewiesen und gelöscht werden. Reguläre Interviewrouten sind serverseitig strikt von Pool-Einträgen getrennt. |
| Fragen-Pool-PDF | Alle, gefilterte oder ausgewählte Fragen lassen sich mit individuellem Dokumenttitel und vorhandenem PDF-Layout als A4-Dokument exportieren. |
| Ideenfragen | Die bestehende `idea_id`-Zuordnung wird beim Filtern, Erstellen und Bearbeiten vollständig berücksichtigt. Fragen bleiben dadurch zuverlässig mit der richtigen Idee verbunden. |
| Sponsor-Buchungsbestätigung | Einzel- und Sammelbestätigungen verwenden das gewählte PDF-Layout. Höhenberechnung, Textumbruch, Seitennummerierung und Seitenwechsel behandeln auch sehr lange Sponsor-, Buchungs- und Notizdaten vollständig. |
| Datenbank | Die Migration für Pool-Herkunft und Zuweisungen ist idempotent und mit passenden Indizes versehen. Es sind keine manuellen SQL-Schritte erforderlich. |
| Qualitätssicherung | Produktions-Builds, Neuinstallation über `install.sh`, authentifizierter ZIP-Update-Test mit echtem Neustart, Zielversionsprüfung, Datenerhalt und Backup-Nachweis, Fragen-Pool-Integration, Ideenfragen-Regression, mehrseitiger Buchungs-PDF-Stresstest, Diff-Hygiene und produktive Abhängigkeitsaudits wurden erfolgreich durchgeführt. |
| Technik | Root, Client, Server, Browser-Titel und In-App-Handbuch melden einheitlich Version 2.14.3. |

### Aktualisierung

Erstellen Sie vor dem Update ein aktuelles Vollbackup und bewahren Sie es außerhalb des Servers auf. Installieren Sie **PodCore-v2.14.3.zip aus Version 2.14.2 oder älter einmalig manuell**, da der alte ZIP-Handler selbst von dem behobenen Fehler betroffen ist und Erfolg melden kann, ohne die aktive Anwendung zu ersetzen. Erst wenn PodCore bereits Version **2.14.3 oder neuer** meldet, ist für Folgereleases **Einstellungen → App-Update** der empfohlene verifizierte ZIP-Weg. Die vollständige Bedien-, Update-, Prüf- und Rückfallanleitung steht unter [`docs/UPDATE-2.14.3.md`](docs/UPDATE-2.14.3.md).

## v2.14.2 – Stabilitätsupdate für Redaktion, Sponsoring und PDF-Exporte

Version **2.14.2** verbessert die Lesbarkeit und Vollständigkeit zentraler Redaktionsfunktionen, stabilisiert Sponsor-Buchungen und korrigiert mehrere geschäftsrelevante PDF-Exporte. Das In-App-Wiki wurde zugleich zu einem durchsuchbaren Endnutzer-Handbuch für alle PodCore-Bereiche ausgebaut.

| Bereich | Änderung |
|---|---|
| Textbaustein-Bibliothek | Eingabe- und Auswahlfelder verwenden kontrastfeste Vorder- und Hintergrundfarben. Titel, Inhalt, Typ und Schlagwörter bleiben dadurch auch im Dunkelmodus klar lesbar. |
| Recherche | Der neue Typ **Freier Text** ermöglicht eigenständige Rechercheeinträge ohne URL. Titel, Haupttext und eine optionale Zusammenfassung werden als übersichtliche Karte dargestellt. |
| Ideenmappen-PDF | Der neue Abschnitt **Themenwerkstatt** exportiert alle befüllten Inhalte aus Perspektive, Leitfrage, Kernaussage, Zielgruppennutzen, Arbeitstiteln, Teaser, Episodenbeschreibung, Show Notes, Call-to-Action und Haupttext. |
| Sponsor-Buchungen | Anlegen, vollständiges Bearbeiten und partielle Statusänderungen speichern alle Formularangaben konsistent. API-Rückgaben verwenden die vom Client erwarteten Feldnamen; nicht geänderte Buchungswerte werden bei Teilupdates nicht mehr überschrieben. Pflichtfelder und unzulässige Laufzeiten werden vor dem Speichern verständlich angezeigt. |
| Sponsor-Dossier | Der Export verwendet die korrekten Vertragsdaten, übernimmt den individuellen Dokumenttitel und exportiert die gewählten Bereiche Stammdaten, Verträge, Buchungen, Abrechnung und Notizen. Der zuvor mögliche interne Serverfehler und zusätzliche reine Footer-Seiten sind behoben. |
| Preislisten-PDF | Jede aktive Werbekategorie wird vollständig mit Beschreibung, Präsentationstext, Festpreis, Preis pro Folge, CPM-Preis, Währung, Farbe, Exklusivität und Status ausgegeben. Ausgewähltes PDF-Layout, Header, Footer, Wasserzeichen und Seitenumbrüche werden berücksichtigt. |
| PDF-Grundlayout | Der zentrale Footer-Renderer zeichnet Fußzeilen innerhalb der echten Seitenränder und erzeugt dadurch keine leeren Zusatzseiten mehr. |
| In-App-Wiki | Das Wiki ist ein vollständiges, durchsuchbares Endnutzer-Handbuch. Es erklärt Navigation, Episoden, RedaktionsHub, Media Library, Sponsoring, Statistiken, PDF-Exporte, Einstellungen, Datenpflege und Administration. Berechtigungsabhängige Inhalte sind gekennzeichnet; die Versionshistorie erscheint kompakt. |
| Technik | Root, Client, Server und Browser-Titel melden einheitlich Version 2.14.2. Für dieses Bugfix-Update sind keine manuellen Datenbankänderungen erforderlich. Ein isolierter Ende-zu-Ende-Test deckt Version, Freitext-Recherche, Themenwerkstatt, Sponsor-Buchungen einschließlich Teilupdate, Dossier und vollständige Preisliste ab. |

### Aktualisierung

Vor dem Update sollte das persistente PodCore-Datenverzeichnis gesichert werden. Das Release-ZIP **PodCore-v2.14.2.zip** kann über die integrierte Update-Funktion eingespielt werden. Bei einer manuellen Aktualisierung werden nach `git pull` die Abhängigkeiten mit pnpm in Root, `client/` und `server/` installiert und anschließend der Produktions-Build erstellt. Eine ausführliche Anleitung mit Bedienwegen und Prüfplan steht unter [`docs/UPDATE-2.14.2.md`](docs/UPDATE-2.14.2.md).

## v2.14.1 – RedaktionsHub-, Sponsoring- und PDF-Wartungsupdate

Version **2.14.1** vervollständigt die bidirektionale Zusammenarbeit zwischen RedaktionsHub und Episoden-Editor, erweitert die Sponsor-Stammdaten um einen optionalen Logo-Upload und schließt mehrere Lücken in Wiki-, Dossier- und Angebots-PDF-Funktionen.

| Bereich | Änderung |
|---|---|
| RedaktionsHub und Episoden-Editor | Verknüpfte Themenentwürfe können gezielt in Episodenbeschreibung, Show Notes, Notizen oder neue Script-Blöcke übernommen werden. Globale und ideenbezogene Textbausteine stehen im Editor mit Suche und Typfilter bereit. |
| Themenfindung | Leitfrage, Kernaussage, Teaser, Episodenbeschreibung, Show Notes und Call-to-Action eines verknüpften Themenentwurfs lassen sich einzeln übernehmen. |
| Sponsor-Logo | Sponsor-Logos sind optional als JPG, PNG, WebP oder GIF bis 10 MB hochladbar, austauschbar und entfernbar. Logo-Dateien werden im persistenten PodCore-Datenverzeichnis gespeichert und in Übersicht sowie Detailkopf angezeigt. |
| Sponsor-Adresse | Das Adressfeld wird im Datenbankschema, in der Migration, im Sponsor-Formular sowie in Erstellen- und Aktualisieren-Routen vollständig persistiert. |
| Sponsor-Übersicht | Der Sponsorname bleibt die primäre Information; Firma und Kontaktperson werden nachgeordnet dargestellt. |
| Sponsor-Dossier | Die fehlende Dossier-PDF-Route ist vorhanden und mit dem Exportdialog der Sponsor-Detailseite verbunden. |
| Angebot-PDF | Individuelle Optionsnamen werden aus dem in der Oberfläche gepflegten Feld `label` übernommen. Für ältere Datensätze bleiben `title` und `name` als Fallbacks erhalten. Der individuelle Name erscheint auch in der Optionssumme. |
| Wiki | Die Wiki-Seite enthält wieder direkt gerenderte Hilfetexte, eine aktualisierte Versionshistorie und eine pnpm-Installationsanleitung. |
| Installation und Start | `install.sh` und `install.bat` installieren mit pnpm reproduzierbar in Root, `client/` und `server/` und erstellen den Produktions-Build. Die Startskripte installieren nichts mehr nach, prüfen den Build-Zustand und berücksichtigen einen konfigurierten `PORT`. Der vollständige Installer und ein isolierter Produktionsstart wurden erfolgreich getestet. |

### Bedienung

Im **Episoden-Editor** erscheint bei einer mit einer Idee verknüpften Episode der Bereich **RedaktionsHub-Inhalte**. Vor der Übernahme zeigt jede Aktion ihr Ziel an. Bestehende Texte werden nicht still überschrieben: Für Beschreibung, Show Notes und Notizen wird neuer Inhalt angehängt; Script-Übernahmen erzeugen einen neuen Block.

Das **Sponsor-Logo** wird unter **Sponsoren → Sponsor öffnen → Stammdaten → Optionales Sponsor-Logo** verwaltet. Das normale Speichern der Stammdaten lässt ein vorhandenes Logo unverändert. Beim Löschen eines Sponsors wird dessen Logo-Datei ebenfalls entfernt.

### Aktualisierung

Vor dem Update sollte eine Sicherung des persistenten PodCore-Datenverzeichnisses erstellt werden. Bei einer manuellen Aktualisierung werden nach `git pull` die Abhängigkeiten mit pnpm im Root-Verzeichnis sowie separat in `client/` und `server/` installiert; anschließend folgen `pnpm run build` und `pnpm start`. Alternativ führt `pnpm run install:all` die drei Installationsschritte aus. Die Installationsskripte für Linux, macOS und Windows bilden denselben Ablauf ab. Die Datenbankmigrationen laufen beim Serverstart automatisch; für 2.14.1 sind keine manuellen SQL-Schritte erforderlich.

## v2.14.0 – Workflow-Update

Version 2.14.0 konzentrierte sich auf die Optimierung des Episoden-Workflows, die Zusammenarbeit und datenbasierte Automatisierungen.

| Bereich | Hauptänderungen |
|---|---|
| Editor | Inline-Editing, automatische Speicherung, Undo/Redo, Live-Vorschau und integrierte Medienverwaltung. |
| Zusammenarbeit | Feldbezogene Kommentare, Erwähnungen, Änderungsverlauf, Diff-Vergleich und Echtzeit-Benachrichtigungen. |
| Automatisierung | Audio-Zeitstempel, Analyse-Jobs und Sponsoring-Empfehlungen. |
| Technik | Erweiterte SQLite-Tabellen, zentrale WebSocket-Schicht und überarbeiteter Episoden-Editor. |

Für Version 2.14.0 wurden Datenbankänderungen ebenfalls automatisch beim Start angewendet.

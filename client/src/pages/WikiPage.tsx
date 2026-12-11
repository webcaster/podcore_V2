import React, { useMemo, useState } from 'react';
import {
  Activity,
  Archive,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  FileEdit,
  FileText,
  Folder,
  HardDrive,
  Headphones,
  HelpCircle,
  LayoutDashboard,
  Library,
  Lightbulb,
  Megaphone,
  MessageSquare,
  Mic2,
  Package,
  Palette,
  Search,
  Settings,
  Shield,
  Sliders,
  Upload,
  UserCheck,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';

interface WikiSection {
  heading?: string;
  text?: string;
  list?: string[];
  tip?: string;
}

interface WikiArticle {
  id: string;
  title: string;
  summary: string;
  content: WikiSection[];
  tags: string[];
  icon: React.ReactNode;
  adminOnly?: boolean;
  compact?: boolean;
}

interface WikiCategory {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  articles: WikiArticle[];
}

const wikiData: WikiCategory[] = [
  {
    id: 'start',
    label: 'Start & Navigation',
    description: 'Anmeldung, Oberfläche und grundlegende Arbeitsweise.',
    icon: <LayoutDashboard size={16} />,
    color: 'text-accent-blue',
    articles: [
      {
        id: 'erste-schritte',
        title: 'Erste Schritte in PodCore',
        summary: 'So melden Sie sich an, orientieren sich in der Oberfläche und beginnen Ihre tägliche Arbeit.',
        icon: <Zap size={18} />,
        tags: ['start', 'anmeldung', 'navigation', 'dashboard'],
        content: [
          {
            heading: 'Anmelden und abmelden',
            text: 'Öffnen Sie PodCore im Browser und melden Sie sich mit Ihrem Benutzernamen und Passwort an. Über das Benutzerkonto in der Navigation können Sie Ihr Profil öffnen oder sich sicher abmelden.',
          },
          {
            heading: 'Hauptnavigation',
            text: 'Die Seitenleiste gruppiert zugängliche Bereiche in Arbeitsplatz, Planung & Archiv, Sponsoring, Auswertungen sowie Einrichtung & Hilfe. Gruppen lassen sich ein- und ausklappen. Die Menüsuche findet auch Einträge in geschlossenen Gruppen; Strg+K beziehungsweise ⌘+K fokussiert die Suche. Nicht freigegebene oder deaktivierte Bereiche werden nicht angeboten. Der aktuelle Bereich bleibt markiert, und die Seitenleiste wird beim Wechsel nicht neu eingehängt.',
            list: [
              'Dashboard für Überblick, Kennzahlen und Schnellzugriffe',
              'Episoden, Episodenplanung und Staffeln für die Produktionsplanung',
              'RedaktionsHub für Ideen, Themenwerkstatt, Recherche und Textbausteine',
              'Media Library für Audio, Bilder, Dokumente und Produktionsmarken',
              'Sponsoring für Kontakte, Verträge, Buchungen, Abrechnung und Auswertungen',
              'Statistiken und Podigee für Reichweiten- und Downloaddaten',
              'Einstellungen, PDF-Layouts, Administration und dieses Wiki',
            ],
          },
          {
            heading: 'Meldungen und Speichern',
            text: 'Erfolgreiche Aktionen und Fehler werden als Meldung angezeigt. Warten Sie bei Datei- und PDF-Exporten auf die Abschlussmeldung. Bei Formularen sollten Pflichtfelder vollständig ausgefüllt sein, bevor Sie speichern.',
            tip: 'Wenn eine Funktion fehlt, prüfen Sie zuerst, ob das zugehörige Modul aktiv ist und Ihre Rolle die erforderliche Berechtigung besitzt.',
          },
        ],
      },
      {
        id: 'dashboard',
        title: 'Dashboard und Schnellzugriffe',
        summary: 'Das Dashboard bündelt aktuelle Aufgaben, Episodenstände und wichtige Kennzahlen.',
        icon: <Activity size={18} />,
        tags: ['dashboard', 'übersicht', 'schnellzugriff'],
        content: [
          {
            heading: 'Überblick nutzen',
            text: 'Das Dashboard ist der Startpunkt nach der Anmeldung. Es zeigt aktuelle Episoden, Produktionsstände und Schnellzugriffe auf häufig benötigte Arbeitsbereiche.',
          },
          {
            heading: 'Direkt weiterarbeiten',
            text: 'Öffnen Sie vorhandene Einträge direkt aus den Dashboard-Karten oder wechseln Sie über die Navigation in die vollständige Listenansicht. Neue Episoden können, sofern freigegeben, ebenfalls über einen Schnellzugriff angelegt werden.',
          },
        ],
      },
      {
        id: 'tutorials-wiki-hilfe',
        title: 'Tutorials, Wiki und geführte Hilfe',
        summary: 'Geführte Tutorials starten, die Wiki-Alternative nutzen und typische Darstellungsprobleme sicher einordnen.',
        icon: <BookOpen size={18} />,
        tags: ['tutorial', 'wiki', 'hilfe', 'führung', 'markierungen', 'pdf'],
        content: [
          {
            heading: 'Tutorial oder Wiki wählen',
            text: 'Wenn für Ihre Rolle ein Tutorial verfügbar ist, können Sie es über den Tutorial-Hinweis oder die Hilfe & Wissensbase öffnen. Die Schaltfläche „Starten“ führt interaktiv durch die App. Wenn Sie lieber selbst navigieren möchten, verwenden Sie die Schaltfläche „Wiki“, um die vollständigen Anleitungen ohne geführte Klicks zu lesen.',
          },
          {
            heading: 'Tutorial auf Mobilgeräten bedienen',
            text: 'Auf kleinen Bildschirmen erscheint die Tutorialkarte kompakt am unteren Bildschirmrand. Screenshot, Erklärung und Markierungsliste besitzen einen eigenen Scrollbereich; die Fortschrittsanzeige sowie die Schaltflächen Zurück, Wiki, Überspringen und Weiter bleiben davon getrennt und jederzeit bedienbar. Die Karte lässt auf mobilen Geräten bewusst Platz über sich, damit ein hervorgehobenes App-Ziel erreichbar bleibt.',
            tip: 'Verwenden Sie bei einem Klickschritt zuerst „Zum Bereich“. Das Ziel wird sichtbar positioniert. Anschließend klicken Sie den violett markierten Bereich oder fahren über „Weiter“ fort, wenn Sie die Aktion bereits ausgeführt haben.',
          },
          {
            heading: 'Wenn eine Führung nicht startet oder ein Ziel fehlt',
            text: 'Ein Tutorial ohne gültige Schritte wird nicht als leerer Bereich geöffnet. PodCore zeigt stattdessen einen verständlichen Hinweis und bietet den direkten Wechsel in die Wissensbasis an. Sollte die Tutorialkarte selbst nicht gerendert werden können, bleibt die übrige App bedienbar und zeigt eine lokale Fallback-Karte mit Schließen- und Wiki-Aktion. Öffnen Sie das Tutorial später erneut oder bitten Sie einen Administrator, die Schritte im Entwickler-Modus zu prüfen.',
            tip: 'Ein Tutorial kann auch ohne Screenshot verwendet werden. Entscheidend sind Titel, Erklärung und gegebenenfalls ein Menü- oder Klickziel. Auf größeren Bildschirmen kann die Kopfzeile der Karte zum Verschieben verwendet werden.',
          },
          {
            heading: 'Screenshots und PDF-Markierungen',
            text: 'Punkte, Kreise und Zeichen in einem Tutorial-Screenshot werden in der interaktiven Führung, im Wiki und im Tutorial-PDF angezeigt. Im PDF-Layout muss die Option „Markierungen und Erklärungen anzeigen“ aktiviert bleiben, wenn Markierungen bewusst ausgeblendet wurden.',
          },
        ],
      },
      {
        id: 'profil-design',
        title: 'Eigenes Profil und persönliches Design',
        summary: 'Persönliche Angaben, Passwort und Darstellungsfarben verwalten.',
        icon: <Palette size={18} />,
        tags: ['profil', 'passwort', 'design', 'theme'],
        content: [
          {
            heading: 'Profil und Passwort',
            text: 'Unter Einstellungen > Mein Profil ändern Sie Ihre persönlichen Daten. Das Passwort wird im separaten Bereich geändert und muss anschließend für die nächste Anmeldung verwendet werden.',
          },
          {
            heading: 'Persönliche Darstellung',
            text: 'Unter Mein Design können Sie Akzent- und Hintergrundfarben auswählen. Die Vorschau zeigt die Wirkung vor dem Speichern. Diese Einstellung betrifft Ihr eigenes Benutzerkonto.',
          },
        ],
      },
    ],
  },
  {
    id: 'episodes',
    label: 'Episoden & Planung',
    description: 'Episoden anlegen, strukturieren, produzieren und veröffentlichen.',
    icon: <Mic2 size={16} />,
    color: 'text-accent-purple',
    articles: [
      {
        id: 'episodenliste',
        title: 'Episodenliste und Status',
        summary: 'Episoden suchen, filtern, duplizieren, löschen und nach Produktionsstatus organisieren.',
        icon: <Mic2 size={18} />,
        tags: ['episoden', 'status', 'filter', 'duplizieren'],
        content: [
          {
            heading: 'Episode anlegen',
            text: 'Öffnen Sie Episoden und wählen Sie Neue Episode. Vergeben Sie Titel, Episodennummer, Beschreibung und einen Startstatus.',
          },
          {
            heading: 'Suchen und filtern',
            text: 'Nutzen Sie Suchfeld und Statusfilter, um auch umfangreiche Episodenlisten schnell einzugrenzen.',
            list: ['Idee', 'Entwurf', 'Aufnahme', 'Produktion', 'Geplant', 'Veröffentlicht', 'Archiviert'],
          },
          {
            heading: 'Duplizieren und löschen',
            text: 'Duplizieren übernimmt eine Episode als Arbeitsgrundlage für einen neuen Eintrag. Löschen entfernt den gewählten Datensatz nach Bestätigung und sollte nur erfolgen, wenn keine weitere Verwendung besteht.',
          },
        ],
      },
      {
        id: 'episoden-editor',
        title: 'Episoden-Editor und Script',
        summary: 'Grunddaten, Recherche, Skript, Produktion, Technik, Werbung, Show-Notes und Abnahme ohne Umwege bearbeiten.',
        icon: <FileEdit size={18} />,
        tags: ['editor', 'script', 'interview', 'fragen', 'freigabe', 'show notes', 'metadaten', 'technik'],
        content: [
          {
            heading: 'Script',
            text: 'Wählen Sie unter „Block hinzufügen“ einen Abschnittstyp aus. Intro, Segment, Interview, Interview-Fragen, Highlights, Werbung, Jingle, Outro und freie Blöcke bleiben verfügbar. Interview und Interview-Fragen erzeugen denselben vollständigen Interview-Block. Die nummerierte Reihenfolge ändern Sie mit den Auf-/Ab-Schaltflächen am Block. Ohne Blöcke bietet die Ansicht „Intro hinzufügen“ als direkten Einstieg.',
          },
          {
            heading: 'Interview-Block fertigstellen',
            text: 'Wählen Sie im Interview-Block zuerst einen Gesprächspartner aus und übernehmen Sie anschließend passende Fragen. Eigene Fragen können direkt im Block eingegeben, zentral gespeichert und zur Freigabe angefordert werden.',
            list: [
              'Partner auswählen und passende Fragen übernehmen',
              'Manuelle Frage direkt im Block erfassen und bei Bedarf zentral speichern',
              'Fragen mit den Sortieraktionen in die gewünschte Gesprächsreihenfolge bringen',
              'Erforderliche Fragen direkt im Editor oder im RedaktionsHub zur Freigabe anfordern',
            ],
            tip: 'Speichern Sie die Episode nach Änderungen. Die Partnerzuordnung, die Fragenreihenfolge und der Freigabestatus bleiben beim erneuten Öffnen erhalten.',
          },
          {
            heading: 'Text bearbeiten',
            text: 'Der Editor unterstützt Fett, Kursiv, Unterstrichen, Überschriften, Zitate, Code, Aufzählungen und Textausrichtung. Vorlagen können gespeichert und später in anderen Episoden geladen werden.',
          },
          {
            heading: 'Weitere Tabs',
            list: [
              'Grunddaten für Titel, Untertitel, Beschreibung, Status, Beteiligte und Termine',
              'Recherche & Ideen für Ideen, Themenentwürfe, Textbausteine und Interviews',
              'Skript für den strukturierten Sprechertext',
              'Produktion und Technik für Aufnahme, Schnitt und wiederkehrende Setups',
              'Werbung für Sponsoring und gebuchte Werbeplätze, sofern freigeschaltet',
              'Show-Notes für veröffentlichungsfertige Begleittexte',
              'Abnahme & Check für Aufnahmebereitschaft, Audioqualität, Rechte und Veröffentlichung',
            ],
          },
          {
            heading: 'Fokusmodus, Speichern und PDF',
            text: 'Der Fokusmodus blendet die zusätzliche rechte Informationsspalte aus, ohne den Text zu ändern. Speichern bleibt auf großen Bildschirmen oben erreichbar; Strg+S beziehungsweise ⌘+S speichert die gesamte Episode. Grunddaten besitzen zusätzlich eine feldweise automatische Speicherung. Diese bestätigt nicht versehentlich offene Skriptänderungen. „PDF exportieren“ öffnet Dokumenttitel, Dateiname, Layout und Notizseiten-Optionen erst bei Bedarf. Schlägt das notwendige Speichern fehl, wird der PDF-Export abgebrochen.',
            tip: 'Die Episodenübersicht bietet direkte Links „Skript bearbeiten“ und „Ablauf prüfen“. Ein Tab kann auch mit ?tab=script, ?tab=production oder ?tab=workflow direkt geöffnet werden. Vor dem Verlassen sollten alle Änderungen gespeichert sein; Links aus dem Editor und das Schließen des Browserfensters warnen bei offenen Änderungen.',
          },
          {
            heading: 'Abschlusskontrolle',
            text: 'Die Zusammenfassung und Checkliste zeigen fehlende Kerndaten wie Titel, Script, Show Notes, Beschreibung, Technikdaten und Veröffentlichungsdatum. Für angelegte Interview-Blöcke werden zusätzlich fehlende Partner, fehlende Fragen und verpflichtende noch nicht freigegebene Fragen angezeigt.',
          },
        ],
      },
      {
        id: 'episoden-planung',
        title: 'Episodenplanung und Staffeln',
        summary: 'Veröffentlichungen zeitlich planen, Kalender exportieren und Episoden Staffeln zuordnen.',
        icon: <Calendar size={18} />,
        tags: ['planung', 'kalender', 'staffeln', 'csv', 'pdf'],
        content: [
          {
            heading: 'Episodenplanung',
            text: 'Die Planungsansicht ordnet Episoden nach ihren Terminen und Produktionsständen. Kalenderdaten können als CSV oder PDF exportiert werden.',
          },
          {
            heading: 'Staffeln',
            text: 'Legen Sie Staffeln mit Nummer, Titel, Beschreibung, Zeitraum und Status an. Episoden können anschließend einer Staffel zugeordnet oder wieder entfernt werden.',
            list: ['Aktiv', 'Geplant', 'Abgeschlossen'],
          },
        ],
      },
      {
        id: 'freigabe-zusammenarbeit',
        title: 'Kommentare, Änderungen und Freigaben',
        summary: 'Episoden im Team kommentieren, Änderungen nachvollziehen und Freigaben steuern.',
        icon: <MessageSquare size={18} />,
        tags: ['kommentare', 'freigabe', 'änderungsverlauf', 'team'],
        content: [
          {
            heading: 'Feldbezogene Kommentare',
            text: 'Kommentare können Bereichen wie Titel, Beschreibung, Script, Sponsoring, Medien oder Allgemein zugeordnet werden. Dadurch bleibt Feedback direkt am betroffenen Arbeitsschritt.',
          },
          {
            heading: 'Änderungsverlauf',
            text: 'Der Verlauf dokumentiert Bearbeitungen an einer Episode. Berechtigte Benutzer können frühere Stände vergleichen und, wenn angeboten, wiederherstellen.',
          },
          {
            heading: 'Freigabestatus',
            text: 'Der Freigabeprozess unterscheidet Ausstehend, Freigabe angefragt, Freigegeben und Zur Überarbeitung. Verwenden Sie Kommentare, um Rückfragen oder Korrekturwünsche nachvollziehbar zu dokumentieren.',
          },
        ],
      },
    ],
  },
  {
    id: 'editorial',
    label: 'RedaktionsHub',
    description: 'Ideen entwickeln, recherchieren und in Episoden überführen.',
    icon: <Lightbulb size={16} />,
    color: 'text-accent-amber',
    articles: [
      {
        id: 'ideen-workflow',
        title: 'Ideen verwalten und ausarbeiten',
        summary: 'Vom Ideeneintrag bis zur verknüpften Episode mit Status, Priorität und vollständiger Ideenmappe.',
        icon: <Lightbulb size={18} />,
        tags: ['ideen', 'status', 'priorität', 'ideenmappe'],
        content: [
          {
            heading: 'Idee anlegen und pflegen',
            text: 'Erfassen Sie Titel, Beschreibung, Status und Priorität. In der Detailansicht finden Sie Übersicht, Themenwerkstatt, Recherche, Interview, Notizen, Checkliste und Episode erstellen.',
          },
          {
            heading: 'Fortschritt erkennen',
            text: 'Die Übersicht zeigt die Anzahl verknüpfter Quellen, Dateien, Interview-Partner, Fragen, Notizen und erledigter Aufgaben.',
          },
          {
            heading: 'Episode erstellen',
            text: 'Aus einer ausgearbeiteten Idee kann direkt eine Episode erzeugt werden. Die Verknüpfung bleibt erhalten, damit Inhalte später im Episoden-Redaktionshub übernommen werden können.',
          },
          {
            heading: 'Papierkorb und Wiederherstellung',
            text: 'Gelöschte Ideenmappen werden zunächst in den Papierkorb verschoben. Öffnen Sie den Papierkorb, wenn eine Idee versehentlich entfernt wurde, und stellen Sie sie dort wieder her. Die Ideenmappe kehrt anschließend mit ihren verknüpften redaktionellen Daten in die Arbeitsansicht zurück.',
          },
        ],
      },
      {
        id: 'staffelplanung',
        title: 'Strategische Staffelplanung',
        summary: 'Staffelziele, Folgenreihenfolge, Alternativen und Partner planen und Positionen ohne Doppelpflege in den Episoden-Editor überführen.',
        icon: <Calendar size={18} />,
        tags: ['staffelplanung', 'staffel', 'dramaturgie', 'alternativen', 'pdf', 'editor'],
        content: [
          {
            heading: 'Planung öffnen',
            text: 'Öffnen Sie im RedaktionsHub den Tab Staffelplanung und wählen Sie eine vorhandene Staffel. Aus der Staffelverwaltung führt Planung öffnen direkt in den passenden Staffelkontext. Legen Sie dort Zielzahl und Leitgedanken fest, damit Themenmix und Dramaturgie nachvollziehbar bleiben.',
          },
          {
            heading: 'Positionen und Alternativen pflegen',
            text: 'Mit Folge planen erfassen Sie Arbeitstitel, Kurzbeschreibung, Themen, Format, Priorität, Status, Termin, Schwerpunkte, Notizen sowie vorgemerkte Partner und Rollen. Geplante Reihenfolge enthält verbindliche Positionen; Alternativen und Überhang sammelt Reserveideen. Positionen können umsortiert, bearbeitet oder als Alternative abgelegt werden.',
          },
          {
            heading: 'PDF und Übergang in den Editor',
            text: 'Der PDF-Dialog exportiert Staffelziel, Reihenfolge und Alternativen mit einem wählbaren Episoden-CI-Layout und einem eigenen Dokumenttitel. Im Episoden-Editor weiterarbeiten erzeugt oder verwendet einmalig die verknüpfte Idee und Episode; ein erneuter Aufruf öffnet dieselbe Episode. Dort führt Zurück zur Planung wieder in die passende Staffelplanung.',
            tip: 'Für Ansicht, Bearbeitung, PDF-Export und den Übergang in den Episoden-Editor gelten getrennte Rechte. Fehlt eine Aktion, prüfen Sie Ihre Rolle oder wenden Sie sich an die Administration.',
          },
          {
            heading: 'Episode oder verwaiste Position löschen',
            text: 'Beim Löschen einer Episode gibt PodCore die verknüpfte Staffelplan-Position und Ideenmappe wieder frei. Falls eine Position mit einer älteren Version verwaist ist, kann sie jetzt direkt in der Staffelplanung gelöscht werden.',
          },
        ],
      },
      {
        id: 'themenwerkstatt',
        title: 'Themenwerkstatt',
        summary: 'Ein Thema redaktionell schärfen und als vollständigen Entwurf für Script und Veröffentlichung vorbereiten.',
        icon: <BookOpen size={18} />,
        tags: ['themenwerkstatt', 'leitfrage', 'teaser', 'show notes', 'cta'],
        content: [
          {
            heading: 'Redaktionelle Felder',
            text: 'Die Themenwerkstatt bündelt Perspektive, Leitfrage, Kernaussage, Zielgruppennutzen, Arbeitstitel, Teaser, Episodenbeschreibung, Show Notes, Call-to-Action und Haupttext.',
          },
          {
            heading: 'Weiterverwendung',
            text: 'Nach dem Verknüpfen mit einer Episode können Teaser, Beschreibung, Show Notes, Haupttext und Call-to-Action gezielt in passende Episodenfelder oder Scriptblöcke übernommen werden.',
          },
          {
            heading: 'PDF-Export',
            text: 'Der Ideenmappen-PDF-Export enthält alle befüllten Themenwerkstatt-Felder. Nicht befüllte Felder werden ausgelassen, damit das Dokument übersichtlich bleibt.',
          },
        ],
      },
      {
        id: 'recherche',
        title: 'Recherche, Dateien und freie Texte',
        summary: 'Quellen, Notizen, Dokumente und eigenständige Recherchetexte an einer Idee sammeln.',
        icon: <Search size={18} />,
        tags: ['recherche', 'quelle', 'freier text', 'upload', 'datei'],
        content: [
          {
            heading: 'Quellen und freie Texte',
            text: 'Fügen Sie Links mit URL oder eigenständige freie Texte ohne URL hinzu. Beide Varianten können Titel, Beschreibung beziehungsweise Zusammenfassung, Hauptinhalt, Tags und einen Bearbeitungsstatus erhalten.',
          },
          {
            heading: 'Status verwenden',
            list: ['Ungelesen', 'In Bearbeitung', 'Gelesen', 'Wichtig', 'Archiviert'],
          },
          {
            heading: 'Dateien',
            text: 'Laden Sie ergänzende Dokumente an einer Idee hoch. Vorhandene Dateien können heruntergeladen oder entfernt werden.',
          },
        ],
      },
      {
        id: 'interview-notizen-checkliste',
        title: 'Interview, Notizen und Checklisten',
        summary: 'Gesprächspartner, Fragen, redaktionelle Notizen und offene Aufgaben gemeinsam vorbereiten.',
        icon: <UserCheck size={18} />,
        tags: ['interview', 'fragen', 'notizen', 'checkliste'],
        content: [
          {
            heading: 'Interview vorbereiten',
            text: 'Hinterlegen Sie Interview-Partner und erstellen Sie dazu passende Fragen. In einer Ideenmappe zeigt die Partnerauswahl nur die dieser Idee zugeordneten Gesprächspartner. Im Episoden-Editor kann derselbe Partner mit seinen Fragen übernommen werden; bei manuell angelegten Folgen steht der reguläre Partnerbestand zur Auswahl. Für die individuelle Vorbereitung kann pro Partner ein persönliches PDF mit Anschreiben und den zugeordneten Fragen erstellt werden.',
          },
          {
            heading: 'Fragenbibliothek, Sortierung und Freigabe',
            text: 'Die zentrale Sammlung heißt Fragenbibliothek. Themen werden natürlich deutsch sortiert, sodass „2. Thema“ vor „10. Thema“ erscheint. Im Modus „Manuell“ können Fragen innerhalb eines Themas mit den Auf- und Ab-Aktionen dauerhaft neu angeordnet werden. Themen lassen sich direkt in der Bibliothek umbenennen; neue oder verschobene Fragen stehen am Ende des passenden Themas.',
            list: [
              'Sortiermodus wählen: manuell, alphabetisch, neueste oder älteste Fragen zuerst',
              'Fragen im manuellen Modus mit den Auf- und Ab-Aktionen verschieben und anschließend speichern',
              'Themen direkt in der Fragenbibliothek umbenennen',
              'Gespeicherte Fragen im RedaktionsHub oder im Interview-Block zur Freigabe anfordern',
            ],
            tip: 'Ist eine Fragenfreigabe in den App-Einstellungen verpflichtend, muss der Interview-Block vor der Episodenfreigabe einen Partner, verwendbare Fragen und die erforderlichen Freigaben enthalten.',
          },
          {
            heading: 'PDF-Exporte mit Sonderzeichen',
            text: 'PodCore liefert DejaVu-Schriften mit dem Release aus. PDF-Exporte funktionieren damit unabhängig von lokal installierten Schriften auf macOS, Windows und Linux. Wählen Sie unter Einstellungen → PDF-Layouts bei Bedarf DejaVu Sans, DejaVu Serif oder DejaVu Sans Mono sowie Textausrichtung und Überschriftenstil. Deutsche Sonderzeichen wie ä, ö, ü und ß werden korrekt ausgegeben.',
            tip: 'Erstellen Sie nach einer Layoutänderung zunächst eine Vorschau. Bei selbst importierten Layouts werden ungültige historische Schriftnamen sicher auf verfügbare Schriften zurückgeführt.',
          },
          {
            heading: 'Notizen und Aufgaben',
            text: 'Notizen halten freie redaktionelle Informationen fest. Die Checkliste strukturiert Aufgaben und zeigt erledigte sowie offene Punkte.',
          },
        ],
      },
      {
        id: 'textbausteine-kalender-archiv',
        title: 'Textbausteine, Redaktionskalender und Archiv',
        summary: 'Wiederverwendbare Texte organisieren, Termine planen und abgeschlossene Inhalte archivieren.',
        icon: <Archive size={18} />,
        tags: ['textbausteine', 'kalender', 'archiv', 'vorlagen'],
        content: [
          {
            heading: 'Textbausteine',
            text: 'Textbausteine können global oder einer Idee zugeordnet sein. Typen wie Intro, Outro, Teaser, Beschreibung, Show Notes, CTA, Sponsoring, Übergang, Frage und freier Baustein erleichtern die spätere Übernahme in Episoden.',
          },
          {
            heading: 'Redaktionskalender',
            text: 'Planen Sie redaktionelle Termine und behalten Sie Ideen sowie Veröffentlichungen im zeitlichen Zusammenhang im Blick. Verfügbare Exportfunktionen nutzen das ausgewählte Kalender-PDF-Layout.',
          },
          {
            heading: 'Archiv und Archivmappe',
            text: 'Archivierte Redaktionsinhalte bleiben auffindbar, ohne die aktive Arbeitsansicht zu überladen. Stellen Sie Einträge wieder her, wenn sie erneut bearbeitet werden sollen. Für archivierte Episoden steht zusätzlich eine ZIP-Archivmappe bereit; sie bündelt die Episode mit Ideenmappe, Interview-, Sponsoring-, Medien- und Workflow-Daten sowie verfügbaren Dateien.',
          },
        ],
      },
    ],
  },
  {
    id: 'media',
    label: 'Media & Produktion',
    description: 'Medien organisieren, anhören, markieren und für Schnittprogramme exportieren.',
    icon: <Library size={16} />,
    color: 'text-accent-cyan',
    articles: [
      {
        id: 'media-library',
        title: 'Media Library',
        summary: 'Audio, Bilder und Dokumente hochladen, ordnen, suchen und mit Metadaten versehen.',
        icon: <Library size={18} />,
        tags: ['media', 'upload', 'ordner', 'audio', 'metadaten'],
        content: [
          {
            heading: 'Ordner und Dateien',
            text: 'Erstellen Sie Ordner, laden Sie Assets hoch und verwenden Sie Suche sowie Typfilter. Dateien können abgespielt, heruntergeladen, bearbeitet oder gelöscht werden.',
          },
          {
            heading: 'Medientypen',
            list: ['Intro', 'Outro', 'Jingle', 'Segment', 'Werbung', 'Interview', 'SFX', 'Musik', 'Sonstiges'],
          },
          {
            heading: 'Metadaten und Rechte',
            text: 'Ergänzen Sie unter anderem Künstler, Sprache, Lizenz, Quelle, Notizen, Audio-Informationen und eigene Felder. Pflegen Sie Rechteangaben vollständig, bevor Assets veröffentlicht werden.',
          },
          {
            heading: 'Episoden-Zuordnung',
            text: 'In der Episodendetailansicht können Medien aus der Bibliothek ausgewählt und dem Produktionskontext der Episode zugeordnet werden.',
          },
        ],
      },
      {
        id: 'audio-editor',
        title: 'Audio-Editor, Marker und Regionen',
        summary: 'Audio visuell prüfen, Schnittpunkte markieren und Daten für DAWs exportieren.',
        icon: <Headphones size={18} />,
        tags: ['audio editor', 'marker', 'regionen', 'daw', 'schnitt'],
        content: [
          {
            heading: 'Waveform bearbeiten',
            text: 'Öffnen Sie in der Media Library den Tab Audio-Editor und wählen Sie eine Audiodatei. Die einfache Ansicht führt durch Anhören, Marken oder Kommentare setzen und Schnittliste exportieren. Sie verändert die Audiodatei nicht. Neben Punktmarken können Sie jetzt einen Bereich mit Start- und Endzeit anlegen. Neue Marken und Kommentare werden direkt gespeichert; Bezeichnungs- und Typfilter ändern nur die Anzeige, nicht den vollständigen Export. Ungültige Zeitpunkte und fehlgeschlagene Datenladungen werden sichtbar abgefangen.',
          },
          {
            heading: 'Regions und erweiterte Werkzeuge',
            text: '„Regions & DAW-Exporte“ öffnet die erweiterte Ansicht. Waveform und Minimap helfen bei der Navigation; Regions markieren Zeitbereiche und lassen sich loopen. Vor dem Wechsel sollten offene Eingaben und Regions gespeichert werden. Die einfache Arbeitsansicht bleibt als Rückweg verfügbar.',
          },
          {
            heading: 'Export für Schnittprogramme',
            text: 'Die einfache Ansicht exportiert eine lesbare PDF-Schnittliste, Audition-Marker als CSV und einen strukturierten Schnittplan als JSON. Die erweiterte Ansicht bietet die bisherigen Marker-/Regions-Austauschformate.',
            list: ['EDL', 'Final Cut Pro XML', 'Reaper-Text', 'Audacity-Labels', 'Adobe Audition XML', 'CSV'],
          },
          {
            tip: 'Prüfen Sie nach dem Import in die Zielsoftware Framerate, Projektstart und Zeitbasis, bevor Sie mit dem Schnitt beginnen.',
          },
        ],
      },
    ],
  },
  {
    id: 'sponsoring',
    label: 'Sponsoring',
    description: 'Sponsoren, Preise, Verträge, Buchungen, Angebote und Abrechnung verwalten.',
    icon: <Megaphone size={16} />,
    color: 'text-accent-green',
    articles: [
      {
        id: 'sponsoren-stammdaten',
        title: 'Sponsoren und Stammdaten',
        summary: 'Kontakte, Adressen, Logo, Status, Lieferart und interne Informationen pflegen.',
        icon: <Users size={18} />,
        tags: ['sponsor', 'kontakt', 'adresse', 'logo', 'status'],
        content: [
          {
            heading: 'Sponsor anlegen',
            text: 'Erfassen Sie Basisinformationen, Kontaktdaten, Beschreibung und interne Notizen. Ein Sponsor-Logo kann optional hochgeladen werden.',
          },
          {
            heading: 'Status und Material',
            text: 'Der Sponsorstatus unterscheidet Aktiv, Inaktiv, Interessent und Pausiert. Für Werbemittel kann Selbst angeliefert, Von uns produziert oder Beides möglich gewählt werden.',
          },
          {
            heading: 'Registerkarten',
            list: ['Stammdaten', 'Verträge', 'Werbe-Slots', 'Buchungen', 'Abrechnung', 'Angebote'],
          },
        ],
      },
      {
        id: 'werbekategorien-preisliste',
        title: 'Werbekategorien und Preisliste',
        summary: 'Werbeformen mit Beschreibung, Preislogik und Präsentationstext definieren und vollständig exportieren.',
        icon: <FileText size={18} />,
        tags: ['werbekategorie', 'preisliste', 'preis', 'cpm', 'pdf', 'csv'],
        content: [
          {
            heading: 'Kategorie einrichten',
            text: 'Definieren Sie Name, Beschreibung, Präsentationstext, Währung, Farbe, Exklusivität und Aktivstatus. Pflegen Sie die angebotenen Preismodelle vollständig.',
            list: ['Festpreis', 'Preis pro Folge', 'Preis pro 1.000 Hörer beziehungsweise CPM'],
          },
          {
            heading: 'Werbepositionen',
            text: 'PodCore unterscheidet Pre-Roll, Mid-Roll, Post-Roll und Host-Read. Die Position wird bei Buchungen und Auswertungen verwendet.',
          },
          {
            heading: 'Preisliste exportieren',
            text: 'Exportieren Sie Werbekategorien als CSV oder als gestaltetes PDF. Der PDF-Export enthält alle gepflegten Angaben je Kategorie und verwendet das gewählte Preislisten-Layout.',
          },
        ],
      },
      {
        id: 'vertraege-slots-buchungen',
        title: 'Verträge, Werbe-Slots und Buchungen',
        summary: 'Laufzeiten, Leistungen, Folgenzuordnung, Preise, Rabatte und Rechnungsstatus zuverlässig erfassen.',
        icon: <Calendar size={18} />,
        tags: ['vertrag', 'slot', 'buchung', 'laufzeit', 'rabatt', 'rechnung'],
        content: [
          {
            heading: 'Verträge',
            text: 'Hinterlegen Sie Vertragsnummer, Titel, Laufzeit, Status und die vereinbarten Konditionen. Verträge können als Grundlage für Buchungen und Dossiers dienen.',
          },
          {
            heading: 'Werbe-Slots',
            text: 'Werbe-Slots bilden verfügbare Werbeformen und Zeiträume ab. Wählen Sie beim Anlegen oder Bearbeiten einer Buchung die passende Werbekategorie beziehungsweise den vorgesehenen Slot.',
          },
          {
            heading: 'Buchung erfassen',
            text: 'Pflichtangaben sind Werbe-Slot beziehungsweise Kategorie sowie Laufzeit von und bis. Ergänzen Sie Platzierungen pro Folge, betroffene Folgen, Preis, Preisanpassung, Hörerbeteiligung, Vertragsfolgen, Rabatt, Buchungsstatus, Rechnungsstatus und Notizen.',
            tip: 'Fügen Sie eine Folge mit dem Plus-Schalter zur Buchung hinzu. Änderungen am Rechnungsstatus erhalten alle übrigen Buchungsdaten.',
          },
          {
            heading: 'Bestätigungen und CSV',
            text: 'Einzelne Buchungen oder alle Buchungen eines Sponsors können als Buchungsbestätigung exportiert werden. Zusätzlich steht ein CSV-Export der Buchungsdaten zur Verfügung.',
          },
        ],
      },
      {
        id: 'angebote',
        title: 'Angebote und Annahme',
        summary: 'Mehrere Angebotsoptionen erstellen, als PDF ausgeben und in verbindliche Daten überführen.',
        icon: <FileEdit size={18} />,
        tags: ['angebot', 'optionen', 'pdf', 'annahme'],
        content: [
          {
            heading: 'Angebot erstellen',
            text: 'Vergeben Sie Titel, Angebotsnummer, Gültigkeit, Einleitungs- und Abschlusstext. Legen Sie eine oder mehrere individuell benannte Optionen mit Positionen und Rabatten an.',
          },
          {
            heading: 'PDF und Annahme',
            text: 'Exportieren Sie das Angebot mit dem passenden Sponsor-Angebotslayout. Bei Annahme kann die gewählte Option in die weitere Vertrags- und Buchungsbearbeitung übernommen werden.',
          },
          {
            heading: 'Archiv',
            text: 'Abgeschlossene oder nicht mehr aktive Angebote werden in der Sponsoring-Übersicht im Archiv geführt.',
          },
        ],
      },
      {
        id: 'abrechnung-dossier',
        title: 'Abrechnung, Leistungsübersicht und Sponsor-Dossier',
        summary: 'Leistungen prüfen, Einnahmen berechnen und ein frei zusammengestelltes Sponsor-Dossier exportieren.',
        icon: <BarChart3 size={18} />,
        tags: ['abrechnung', 'leistung', 'dossier', 'tkp', 'cpm', 'pdf'],
        content: [
          {
            heading: 'Abrechnung und Leistung',
            text: 'Die Abrechnungsansicht fasst Buchungswerte, Rabatte, Rechnungsstatus und Hörerwerte zusammen. Leistungsübersichten können als PDF und CSV exportiert werden; der TKP-Kalkulator unterstützt die Bewertung reichweitenabhängiger Modelle.',
          },
          {
            heading: 'Sponsor-Dossier',
            text: 'Wählen Sie beim Export einen Dokumenttitel, ein PDF-Layout und die gewünschten Bereiche. Verfügbar sind Stammdaten, Verträge, Buchungen, Abrechnung und interne Notizen.',
          },
          {
            heading: 'Buchungskalender und Einnahmen',
            text: 'Der Buchungskalender kombiniert Episodenbuchungen, Zeitraum-Slots, Werbeplätze, Vorplanungen, Verträge und aktuelle Buchungen. Die Einnahmenansicht zeigt Werte pro Sponsor, Platzierung, Monat, Kategorie und Auslastung.',
          },
        ],
      },
      {
        id: 'sponsoring-reports',
        title: 'Sponsoring-Berichte',
        summary: 'Platzierungen, Lieferarten, Sponsoren und Werbekategorien filtern und auswerten.',
        icon: <BarChart3 size={18} />,
        tags: ['bericht', 'auswertung', 'platzierung', 'export'],
        content: [
          {
            heading: 'Bericht filtern',
            text: 'Grenzen Sie Berichte nach Sponsor und Zeitraum ein. Die Auswertung umfasst Platzierungen nach Status und Position, Werbemittel-Lieferung sowie Zusammenfassungen je Sponsor und Werbekategorie.',
          },
          {
            heading: 'Export',
            text: 'Speichern Sie die gefilterte Auswertung im angebotenen Exportformat, um sie außerhalb von PodCore weiterzugeben oder zu archivieren.',
          },
        ],
      },
    ],
  },
  {
    id: 'analytics',
    label: 'Statistiken & Podigee',
    description: 'Reichweitenwerte erfassen und verbundene Podigee-Daten auswerten.',
    icon: <BarChart3 size={16} />,
    color: 'text-accent-cyan',
    articles: [
      {
        id: 'statistiken',
        title: 'Manuelle Podcast-Statistiken',
        summary: 'Downloads, Plays und eindeutige Hörer erfassen und nach Episode auswerten.',
        icon: <BarChart3 size={18} />,
        tags: ['statistik', 'downloads', 'plays', 'hörer'],
        content: [
          {
            heading: 'Eintrag erfassen',
            text: 'Wählen Sie Episode und Datum und tragen Sie Downloads, Plays, eindeutige Hörer sowie optionale Notizen ein. Vorhandene Werte können bearbeitet oder gelöscht werden.',
          },
          {
            heading: 'Ansichten',
            text: 'Die Übersicht zeigt Gesamtsummen, Trends und Top-Episoden. Weitere Tabs listen einzelne Einträge und zusammengefasste Werte je Episode.',
          },
        ],
      },
      {
        id: 'podigee-analytics',
        title: 'Podigee verbinden und auswerten',
        summary: 'Podigee-Zugang konfigurieren und Downloads, Clients sowie Regionen direkt in PodCore analysieren.',
        icon: <Activity size={18} />,
        tags: ['podigee', 'analytics', 'clients', 'regionen'],
        content: [
          {
            heading: 'Verbindung herstellen',
            text: 'Administratoren hinterlegen die Podigee-Verbindung unter Podcast-Einstellungen. Nach erfolgreichem Verbindungstest und Auswahl des Podcasts werden die verfügbaren Analytics-Daten geladen.',
          },
          {
            heading: 'Auswertungen',
            text: 'Die Podigee-Seite gliedert sich in Übersicht, Episoden, Apps & Clients sowie Regionen. Sie zeigt Downloadtrends, Top-Episoden und Verteilungen nach Client beziehungsweise Land.',
          },
        ],
      },
    ],
  },
  {
    id: 'pdf',
    label: 'PDF & Exporte',
    description: 'Dokumente exportieren und ihr Erscheinungsbild zentral gestalten.',
    icon: <FileText size={16} />,
    color: 'text-accent-green',
    articles: [
      {
        id: 'pdf-layouts',
        title: 'PDF-Layouts verwalten',
        summary: 'Layouts je Dokumenttyp erstellen, klonen, gestalten, prüfen und als Standard festlegen.',
        icon: <Sliders size={18} />,
        tags: ['pdf', 'layout', 'ci', 'header', 'footer', 'wasserzeichen'],
        content: [
          {
            heading: 'Layout auswählen oder erstellen',
            text: 'Filtern Sie die Layoutliste nach Exporttyp. Erstellen Sie ein neues Layout auf Basis der Standardwerte oder klonen Sie ein vorhandenes Layout als Ausgangspunkt.',
          },
          {
            heading: 'Gestaltungsbereiche',
            list: [
              'Seitenformat A4 oder Letter sowie Hoch- oder Querformat',
              'Seitenränder, Abstände und Trennlinien',
              'Farben und Typografie',
              'Header mit Logo, Podcast-Name und Dokumenttitel',
              'Footer mit Seitenzahlen, Datum und Podcast-Name',
              'Sichtbare Inhaltssektionen je Exporttyp',
              'Optionales Wasserzeichen und erweiterte Abstände',
            ],
          },
          {
            heading: 'Vorschau und Standard',
            text: 'Prüfen Sie Änderungen in der PDF-Vorschau und speichern Sie erst danach. Ein Standardlayout wird automatisch vorausgewählt, kann beim jeweiligen Export aber durch ein anderes passendes Layout ersetzt werden.',
          },
        ],
      },
      {
        id: 'export-uebersicht',
        title: 'Übersicht der Exporte',
        summary: 'Welcher Bereich welche PDF-, CSV-, Backup- oder Produktionsformate bereitstellt.',
        icon: <Download size={18} />,
        tags: ['export', 'pdf', 'csv', 'backup', 'daw'],
        content: [
          {
            heading: 'Redaktion und Episoden',
            list: ['Episoden-Dokument', 'Episoden-Skript als Tabelle', 'Ideenmappe', 'Redaktionskalender', 'Episodenplanung als PDF oder CSV', 'Strategische Staffelplanung als PDF'],
          },
          {
            heading: 'Sponsoring',
            list: ['Preisliste als PDF oder CSV', 'Sponsor-Angebot', 'Sponsor-Dossier', 'Buchungsbestätigung', 'Buchungskalender', 'Sponsoring-Abrechnung', 'Leistungsübersicht', 'Buchungs- und Berichtsdaten als CSV'],
          },
          {
            heading: 'Produktion und Daten',
            list: ['Audio-Marker als EDL, FCPXML, Reaper, Audacity, Audition XML oder CSV', 'Episoden- und Redaktionsbackup als JSON', 'Vollbackup als ZIP mit Fach- und Konfigurationsdaten, Medien, Ideenmappe-Uploads, Brandingbildern und Sponsorlogos', 'Systembackup und Update-ZIP für Administratoren'],
          },
          {
            tip: 'Wählen Sie vor PDF-Exporten das gewünschte Layout und vergeben Sie, wenn angeboten, einen eindeutigen Dateinamen beziehungsweise Dokumenttitel.',
          },
        ],
      },
    ],
  },
  {
    id: 'settings',
    label: 'Einstellungen & Daten',
    description: 'Podcast-Profil, Speicher, Backups, App-Konfiguration und Updates.',
    icon: <Settings size={16} />,
    color: 'text-text-secondary',
    articles: [
      {
        id: 'podcast-branding',
        title: 'Podcast-Profil und Branding',
        summary: 'Podcast-Stammdaten, Logo, Cover und technische Standardwerte pflegen.',
        icon: <Palette size={18} />,
        tags: ['podcast', 'branding', 'logo', 'cover', 'technik'],
        adminOnly: true,
        content: [
          {
            heading: 'Podcast-Stammdaten',
            text: 'Pflegen Sie Podcast-Name, Kurzbeschreibung und weitere Stammdaten. Diese Angaben werden je nach Dokumentlayout in Navigation, Berichten und PDF-Exporten verwendet.',
          },
          {
            heading: 'Logo und Cover',
            text: 'Laden Sie Logo und Cover über die Dateiauswahl oder per Drag-and-drop hoch. Prüfen Sie die Vorschau und verwenden Sie geeignete, ausreichend große Bilddateien.',
          },
          {
            heading: 'Technische Standarddaten',
            text: 'Hinterlegen Sie wiederkehrende Audio-Spezifikationen, Hard- und Software, Nachbearbeitung sowie Musik- und Lizenzhinweise als Standard für neue Episoden.',
          },
          {
            heading: 'Mehrere Podcasts optional verwalten',
            text: 'Öffnen Sie Einstellungen → Podcast und aktivieren Sie Mehrfach-Podcast nur bei Bedarf. Danach führt Profile wechseln zur Profilverwaltung. Wählen Sie beim gewünschten zweiten Profil Aktiv setzen; der Arbeitsbereich wird neu geladen und zeigt ausschließlich dessen getrennte Episoden, Medien, Sponsoring- und Rechteinformationen.',
            tip: 'Das Deaktivieren entfernt keine Daten. Das zuletzt aktive Profil bleibt der verwendete Datenbereich.',
          },
        ],
      },
      {
        id: 'speicher-backup-import',
        title: 'Speicher, Backup und Datenimport',
        summary: 'Speicherbackend wählen, Daten exportieren, Backups erstellen und kontrolliert wieder einspielen.',
        icon: <HardDrive size={18} />,
        tags: ['speicher', 'backup', 'import', 'webdav', 'sftp', 's3'],
        adminOnly: true,
        content: [
          {
            heading: 'Speicherbackend',
            text: 'Die Statuskarte unter Branding & Backup → Speicher trennt Betriebsdaten, Medienablage, Sicherungen und das aktive Medienziel. Medien können lokal, über WebDAV oder S3-kompatibel abgelegt werden. Testen Sie neue Zugangsdaten oder lokale Pfade vor dem Speichern und ändern Sie produktive Speicherziele nur mit vorhandenem Backup. SFTP/SSH ist sichtbar deaktiviert, solange diese Anbindung nicht bereitsteht.',
          },
          {
            heading: 'Datenexport',
            text: 'Podcast-Einstellungen bieten JSON-Exporte für Episoden und Redaktion. Neue Vollbackups werden als ZIP-Archiv im Format podcore-backup erstellt. Das Archiv enthält das Manifest podcore-backup.json, die exportierten Tabellen und – sofern vorhanden – lokale Medienassets, Ideenmappe-Uploads, Brandingbilder und Sponsorlogos. Gespeicherte Backups können verwaltet und heruntergeladen werden.',
          },
          {
            heading: 'Import mit Vorschau und Rückfall',
            text: 'Wählen Sie unter Administration → Backup importieren zuerst die ZIP- oder Legacy-JSON-Datei. Die Vorschau zeigt Format, Tabellen, Archivstatus und enthaltene Dateien. Bei einem ZIP-Vollbackup prüft PodCore Manifest, sichere Wiederherstellungspfade und SHA-256-Prüfsummen, bevor Daten übernommen werden. Anschließend wählen Sie Zusammenführen oder Überschreiben.',
            tip: 'Vor der Wiederherstellung erstellt PodCore automatisch ein pre-import-Archiv. Fehlt eine Datei, stimmt eine Prüfsumme nicht oder ist der Archivpfad ungültig, wird der Import vor einer stillen Teilübernahme abgebrochen. Ältere JSON-Backups bleiben als gekennzeichnete Legacy-Sicherungen importierbar.',
          },
          {
            heading: 'Automatische Sicherungen',
            text: 'Die In-App-Automatik und die systemgeplante Sicherung verwenden denselben ZIP-Standard. Intervall, Aufbewahrungsanzahl und die Einbettung lokaler Dateien können in den Backup-Einstellungen festgelegt werden. Die Aufbewahrung bereinigt ausschließlich ältere automatische Archive.',
          },
        ],
      },
      {
        id: 'app-einstellungen',
        title: 'App-Einstellungen',
        summary: 'Allgemeine Vorgaben, Uploads, Nummernkreise, Sicherheit und Freigabeworkflow konfigurieren.',
        icon: <Wrench size={18} />,
        tags: ['app', 'einstellungen', 'sicherheit', 'nummernkreis', 'workflow'],
        adminOnly: true,
        content: [
          {
            heading: 'Zentrale Vorgaben',
            text: 'Administratoren verwalten allgemeine Anwendungseinstellungen, Upload-Verzeichnis, Rechnungs- und Angebotsnummern sowie Sicherheits- und Freigabeoptionen. Farben, Schriften und weitere Gestaltungselemente für PDFs werden ausschließlich im jeweiligen PDF-Layout gepflegt.',
          },
          {
            heading: 'Änderungen planen',
            text: 'Dokumentieren Sie produktionsrelevante Änderungen und testen Sie PDF-, Upload- und Freigabeabläufe anschließend mit einem Testdatensatz.',
          },
        ],
      },
      {
        id: 'update',
        title: 'PodCore aktualisieren',
        summary: 'Neue Releases auf GitHub prüfen, das App-ZIP herunterladen und kontrolliert manuell installieren.',
        icon: <Download size={18} />,
        tags: ['update', 'zip', 'github', 'version', 'rollback'],
        adminOnly: true,
        content: [
          {
            heading: 'Vor dem Update',
            text: 'Erstellen und laden Sie ein aktuelles Vollbackup herunter. Prüfen Sie freien Speicherplatz, Versionshinweise und die zum Paket gehörende Prüfsumme.',
          },
          {
            heading: 'Manuelle Installation',
            text: 'Öffnen Sie Einstellungen > App-Update und prüfen Sie das offizielle GitHub-Release. Beenden Sie PodCore vollständig, laden Sie das App-ZIP herunter und ersetzen Sie ausschließlich die Programmdateien. Den Datenordner sowie podcore.db behalten Sie unverändert bei. Starten Sie PodCore anschließend einmal neu.',
          },
          {
            heading: 'GitHub-Prüfung',
            text: 'Falls konfiguriert, kann PodCore nach einem verfügbaren GitHub-Release suchen und den offiziellen Download anzeigen.',
          },
          {
            heading: 'Übernahme, Neustart und Kontrolle',
            text: 'Beim Anwenden erstellt PodCore eine Sicherung des bisherigen Programmstands, übernimmt die geprüften Dateien rollbackfähig und startet den Server neu. Der Vorgang gilt erst als erfolgreich, wenn der neu gestartete Prozess die Zielversion bestätigt. Kontrollieren Sie anschließend Anmeldung, Dashboard, einen Datensatz pro Hauptbereich und mindestens einen PDF-Export. Bewahren Sie das Vorher-Backup auf, bis der Betrieb bestätigt ist.',
          },
        ],
      },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    description: 'Benutzer, Rollen, Module, System und Datenbank verwalten.',
    icon: <Shield size={16} />,
    color: 'text-accent-red',
    articles: [
      {
        id: 'benutzer-rollen',
        title: 'Benutzer, Rollen und Rechte',
        summary: 'Konten verwalten und Zugriffe nach dem Prinzip der erforderlichen Berechtigungen steuern.',
        icon: <Users size={18} />,
        tags: ['admin', 'benutzer', 'rollen', 'rechte', 'passwort'],
        adminOnly: true,
        content: [
          {
            heading: 'Benutzerverwaltung',
            text: 'Administratoren können Benutzer anlegen, bearbeiten, deaktivieren, Passwörter zurücksetzen und Konten löschen. Bei einer Löschung können zugehörige Inhalte auf ein anderes Konto übertragen werden.',
          },
          {
            heading: 'Rollen und Rechte',
            text: 'Rollen bündeln Berechtigungen für Funktionsgruppen. Vergeben Sie nur die für die jeweilige Aufgabe notwendigen Rechte und testen Sie neue Rollen mit einem eigenen Testkonto.',
          },
          {
            heading: 'Staffelplanung steuern',
            text: 'Für die strategische Staffelplanung stehen vier getrennte Rechte zur Verfügung. Damit kann beispielsweise die Moderation Planungen lesen und exportieren, ohne Positionen zu verändern oder eine Episode anzulegen.',
            list: [
              'Staffelplanung ansehen: Staffelziele und Planpositionen lesen',
              'Staffelplanung bearbeiten: Ziele und Positionen anlegen, ändern, umsortieren oder löschen',
              'Staffelplanung exportieren: den Staffelplan als PDF ausgeben',
              'Staffelplanung in Episode überführen: eine Position in Idee und Episode übergeben',
            ],
            tip: 'Neue Staffelplan-Rechte werden bei bestehenden Konten anhand der Rolle ergänzt. Individuell ausdrücklich deaktivierte Rechte bleiben weiterhin deaktiviert.',
          },
        ],
      },
      {
        id: 'module-system-logs',
        title: 'Module, System, Datenbank und Logs',
        summary: 'Funktionsmodule aktivieren, Systemzustand prüfen, Backups verwalten und technische Ereignisse nachvollziehen.',
        icon: <Database size={18} />,
        tags: ['admin', 'module', 'system', 'datenbank', 'logs'],
        adminOnly: true,
        content: [
          {
            heading: 'Module',
            text: 'Feature-Schalter steuern, welche Hauptbereiche in PodCore verfügbar sind. Deaktivieren Sie produktiv genutzte Module nur nach Abstimmung, da ihre Navigation für Benutzer verschwindet.',
          },
          {
            heading: 'System und Backups',
            text: 'Die Systemansicht zeigt Statusinformationen und bietet administrative Backup-, Import- und Updatefunktionen. Das Änderungsprotokoll hilft bei der Kontrolle ausgeführter Wartungsschritte.',
          },
          {
            heading: 'Datenbank und Logs',
            text: 'Der Datenbankstatus zeigt die tatsächlich aktive Datenbank, Datenbankdatei, Datenordner und Medienablage. SQLite ist der unterstützte Standardbetrieb. Eine MySQL-/MariaDB-Verbindung kann getestet und für eine vollständige Datenkopie vorbereitet werden; diese Kopie stellt die laufende PodCore-Instanz nicht automatisch um. Im Logs-Tab können Administratoren Fehlerprotokolle als JSON exportieren. Die Bereinigung verlangt die Eingabe LOGS LÖSCHEN und betrifft ausschließlich Protokolle, niemals Anwendungsdaten, Medien oder Backups. Führen Sie Migrationen ausschließlich mit aktuellem Backup und geplantem Wartungsfenster aus.',
          },
        ],
      },
    ],
  },
  {
    id: 'versions',
    label: 'Versionshistorie',
    description: 'Kompakter Überblick über die jüngsten Änderungen.',
    icon: <Package size={16} />,
    color: 'text-text-secondary',
    articles: [
      {
        id: 'v2-16-57',
        title: 'v2.16.57 · Klarer Produktionsfluss ohne KI',
        summary: 'Dashboard und Episoden-Editor führen jetzt in vier verständlichen Phasen durch die Produktion.',
        icon: <CheckCircle size={16} />,
        tags: ['aktuell', 'v2.16.57', 'ui', 'ux', 'workflow', 'editor'],
        compact: true,
        content: [{ text: 'Der neue Produktionsfluss auf dem Dashboard führt über Importieren, Bearbeiten, Prüfen und Veröffentlichen direkt zu den passenden Bereichen. Im Episoden-Editor bündeln die Hauptphasen Vorbereiten, Skript, Produktion und Veröffentlichen die bisher gleichrangigen Detailbereiche. Die Detailtabs bleiben vollständig erhalten. Die Verbesserung übernimmt keine KI-Funktionen und verändert weder Rollen, Berechtigungen noch Offline- und Backup-Funktionen.' }],
      },
      {
        id: 'v2-16-56',
        title: 'v2.16.56 · Verlässlichere Editoren und Audio-Schnittlisten',
        summary: 'Autosave im Episoden-Editor, Bereichsmarker im Audio-Editor und verständlichere PDF-Layout-Zustände.',
        icon: <CheckCircle size={16} />,
        tags: ['aktuell', 'v2.16.56', 'editor', 'autosave', 'audio', 'pdf'],
        compact: true,
        content: [{ text: 'Der Episoden-Editor speichert nach einer kurzen Schreibpause automatisch und versucht beim Wechsel in einen Hintergrundtab erneut zu speichern. Der manuelle Speicherbutton und Strg/⌘+S bleiben erhalten. Der Audio-Editor unterstützt semantische Bereichsmarker mit Start und Ende; Schnittliste, JSON und Audition-CSV übernehmen deren Dauer. Die PDF-Layout-Auswahl zeigt Lade-, Fehler- und Leerzustände verständlich an. Details und Quellen stehen in docs/UX-ROADMAP-2.16.56.md.' }],
      },
      {
        id: 'v2-16-55',
        title: 'v2.16.55 · Ruhigeres UI und klare Orientierung',
        summary: 'Kontextleiste für Unterseiten, verständlichere Dashboard-Aktionen und eine ruhigere visuelle Hierarchie.',
        icon: <CheckCircle size={16} />,
        tags: ['aktuell', 'v2.16.55', 'ui', 'ux', 'dashboard', 'navigation', 'orientierung'],
        compact: true,
        content: [{ text: 'Oberhalb einer Unterseite zeigt die Kontextleiste jetzt Arbeitsgruppe und aktive Seite. Das Dashboard führt Neue Episode, Neue Idee, Asset hochladen und Neuer Sponsor als kurze Arbeitsschritte mit Folgehinweisen auf. Karten und Seitenköpfe verwenden weniger Schatten und klarere Abstände. Die persönliche Dashboard-Reihenfolge, Sichtbarkeit, Dichte und Begrüßung bleiben unverändert. Die Menüsuche und die aufgeklappten Navigationsgruppen bleiben der schnelle Weg zu selten genutzten Bereichen.' }],
      },
      {
        id: 'v2-16-54',
        title: 'v2.16.54 · Kürzere Arbeitswege und ruhigeres UI',
        summary: 'Gruppierte Navigation mit Suche, fokussierter Episoden-Editor, einfachere Erstellung und eine angebundene Audio-Arbeitsansicht.',
        icon: <CheckCircle size={16} />,
        tags: ['aktuell', 'v2.16.54', 'editor', 'navigation', 'audio', 'workflow'],
        compact: true,
        content: [{ text: 'Die Seitenleiste besitzt eine gruppenübergreifende Menüsuche, verständliche Arbeitsbereiche und eine stabile Komponentenidentität. Der Episoden-Editor bündelt PDF-Optionen, bietet Fokusmodus, Direktlinks und Speichern per Tastatur. Neue Episoden benötigen zunächst nur einen Titel; Suche, Filter und Fehlerzustände wurden präzisiert. Die Media Library öffnet eine einfache Audioansicht mit Marken-/Kommentarsuche und sicheren Aktionen; Regions und DAW-Exporte bleiben als erweiterte Ansicht verfügbar. Ruhigere Flächen und zum Sidebarhintergrund passende Textfarben verbessern die Lesbarkeit.' }],
      },
      {
        id: 'v2-16-48',
        title: 'v2.16.48 · Mobile Tutorialführung und Backup-Hilfe',
        summary: 'Tutorialkarte auf kleinen Displays lesbar und bedienbar; Wiki um sichere ZIP-Vollbackups und Wiederherstellung erweitert.',
        icon: <CheckCircle size={16} />,
        tags: ['aktuell', 'v2.16.48', 'tutorial', 'mobil', 'markierungen', 'backup', 'wiederherstellung'],
        compact: true,
        content: [
          {
            text: 'Die interaktive Tutorialkarte trennt auf kleinen Bildschirmen nun den scrollbaren Screenshot-, Text- und Markierungsbereich von der dauerhaft erreichbaren Aktionsleiste. Zurück, Wiki, Überspringen, Zum Bereich und Weiter sind explizit für Touch-Bedienung ausgelegt. Die Wissensbasis erläutert außerdem den vollständigen ZIP-Backup-Ablauf mit Vorschau, Dateimanifest, Prüfsummen, automatischer Vorab-Sicherung und Legacy-JSON-Hinweis.',
          },
        ],
      },
      {
        id: 'v2-14-10',
        title: 'v2.14.10 · PDF-Schriften und Fragenbibliothek',
        summary: 'Mitgelieferte Unicode-Schriften, stabiler PDF-Export, neue Layoutoptionen sowie natürlich sortierte und dauerhaft umsortierbare Fragenbibliothek.',
        icon: <CheckCircle size={16} />,
        tags: ['aktuell', 'v2.14.10', 'pdf', 'unicode', 'sonderzeichen', 'fragenbibliothek', 'sortierung'],
        compact: true,
        content: [
          {
            text: 'Alle PDF-Exportwege registrieren mitgelieferte DejaVu-Schriften und vermeiden damit Abhängigkeiten von Betriebssystemschriften. Ungültige ältere Schriftnamen werden sicher aufgelöst; deutsche Sonderzeichen und doppelt kodierte Texte wie „GesprÄch“ werden korrekt dargestellt. Der PDF-Layout-Manager bietet zusätzliche Unicode-Schriftfamilien, Textausrichtung und Überschriftenstile. Die Fragenbibliothek sortiert Themen natürlich; Fragen lassen sich im manuellen Modus dauerhaft verschieben und Themen direkt umbenennen.',
          },
        ],
      },
      {
        id: 'v2-14-9',
        title: 'v2.14.9 · Interview-Fertigstellung und Speichertransparenz',
        summary: 'Einheitliche Interview-Blöcke, Fragenfreigabe und -sortierung, klarer Episodenabschluss sowie sichtbare Datenbank- und Speicherorte.',
        icon: <CheckCircle size={16} />,
        tags: ['v2.14.9', 'interview', 'fragen', 'freigabe', 'speicher', 'datenbank', 'staffelplanung'],
        compact: true,
        content: [
          {
            text: 'Die Aktionen „+ Interview“ und „Interview-Fragen“ führen jetzt in denselben vollständigen Block mit Partnerauswahl, Fragenübernahme, manueller Eingabe und Sortierung. Gespeicherte Fragen können direkt zur Freigabe angefordert werden; der Episodenabschluss berücksichtigt fehlende Partner, Fragen und verpflichtende Freigaben. Administration zeigt die aktive SQLite-Datenbank und die relevanten Speicherorte transparent an. Eine MySQL-/MariaDB-Datenkopie bleibt klar vom aktiven Betrieb getrennt. Nach dem Löschen einer Episode können verknüpfte oder ältere verwaiste Staffelplan-Positionen bereinigt werden.',
          },
        ],
      },
      {
        id: 'v2-14-8',
        title: 'v2.14.8 · PDF-, Archiv- und Wiederherstellungsupdate',
        summary: 'Vollständige Fragen-Pool- und Interview-PDFs, wiederherstellbare Ideenmappen, partnergenaue Fragenverwaltung und ZIP-Archivmappen für archivierte Episoden.',
        icon: <CheckCircle size={16} />,
        tags: ['v2.14.8', 'pdf', 'archiv', 'papierkorb', 'interviews'],
        compact: true,
        content: [
          {
            text: 'Fragen-Pool-PDFs halten auch bei Seitenwechseln vollständige Fragenblöcke zusammen. Themen im allgemeinen Pool können umbenannt werden. Persönliche Interview-PDFs enthalten Anschreiben und Fragen eines Partners. Gelöschte Ideenmappen können aus dem Papierkorb wiederhergestellt werden, während deren Fragenverwaltung nur die eigenen Partner anzeigt. Der Kopf des modernen Staffelplan-PDFs trennt Logo und Titel. Archivierte Episoden lassen sich als ZIP-Archivmappe mit strukturierten Daten und verfügbaren Dateien herunterladen.',
          },
        ],
      },
      {
        id: 'v2-14-7',
        title: 'v2.14.7 · Ideenmappen-Workflow und geprüfte Hotfixes',
        summary: 'Strategische Folgen werden zuerst als Ideenmappe vorbereitet; Staffelplanung, Editor, Interviews, Sponsoring und PDF-Export wurden funktional nachgeschärft.',
        icon: <CheckCircle size={16} />,
        tags: ['v2.14.7', 'ideenmappe', 'staffelplanung', 'interviews', 'sponsoring', 'pdf'],
        compact: true,
        content: [
          {
            text: 'Eine Planposition der strategischen Staffelplanung erzeugt jetzt zuerst eine Ideenmappe als redaktionelle Sammelstelle. Erst aus dieser Ideenmappe wird die Episode erstellt. Folgennummern sind frei wählbar und erlauben auch Folge 0. Der Staffelplan exportiert mit dem Layout „Staffelplanung Modern“ als Übersicht mit klaren Informationskarten. Im Episoden-Editor sind Medien-Upload, Kommentare & Feedback sowie Versionsverlauf übersichtlich einklappbar; verknüpfte Interview-Partner werden im Ideenmappen-Kontext gefiltert. Partnerfragen lassen sich sortieren und in die Fragenbibliothek übernehmen. Ein Sponsor mit vollständiger Vertragslaufzeit erhält automatisch einen verwaltbaren Erstvertrag.',
          },
        ],
      },
      {
        id: 'v2-14-4',
        title: 'v2.14.4 · Strategische Staffelplanung',
        summary: 'Neue strategische Planungsebene pro Staffel mit PDF-Export, atomarem Übergang in den Episoden-Editor und granularen Rollenrechten.',
        icon: <CheckCircle size={16} />,
        tags: ['v2.14.4', 'staffelplanung', 'pdf', 'rollen'],
        compact: true,
        content: [
          {
            text: 'Der RedaktionsHub enthält jetzt den Tab Staffelplanung für Staffelziele, dramaturgische Reihenfolge, Alternativen, Themen, Formate, Partner und Notizen. Die Staffelverwaltung bietet Planung öffnen als Direkteinstieg. Staffelpläne lassen sich mit frei wählbarem Dokumenttitel und CI-Layout als PDF exportieren. Geeignete Positionen werden atomar in Idee und Episode überführt, im Editor als strategisch verknüpft gekennzeichnet und führen über Zurück zur Planung wieder in den passenden Staffelkontext. Lesen, Bearbeiten, PDF-Export und Editorübergang sind getrennt berechtigbar; bestehende Konten erhalten neue Rollenrechte automatisch, ohne bewusste individuelle Sperren zu überschreiben.',
          },
        ],
      },
      {
        id: 'v2-14-3',
        title: 'v2.14.3 · Update- und Redaktionsupdate',
        summary: 'ZIP-Updates werden verifiziert übernommen; allgemeiner Fragen-Pool und Buchungs-PDFs wurden erweitert und stabilisiert.',
        icon: <CheckCircle size={16} />,
        tags: ['v2.14.3', 'update', 'fragen-pool'],
        compact: true,
        content: [
          {
            text: '2.14.3 wird von 2.14.2 oder älter einmalig manuell installiert, weil der alte ZIP-Handler sich nicht zuverlässig selbst ersetzen kann. Ab laufender Version 2.14.3 baut der reparierte ZIP-Ablauf Folgereleases im Staging, installiert Abhängigkeiten nicht interaktiv, sichert den bisherigen Programmstand, rollt bei Fehlern zurück und bestätigt Erfolg erst nach dem Neustart mit der Zielversion. Der RedaktionsHub erhält außerdem einen allgemeinen, thematisch gruppierten Fragen-Pool mit Suche, Auswahl, Zuweisung, Kopieren und PDF-Export. Buchungsbestätigungen verwenden das gewählte Layout und umbrechen lange Einzel- und Sammeldokumente zuverlässig.',
          },
        ],
      },
      {
        id: 'v2-14-2',
        title: 'v2.14.2 · Bugfix-Update',
        summary: 'Recherche, Textbausteine, Sponsor-Buchungen und PDF-Exporte stabilisiert; Wiki zum Endnutzer-Handbuch ausgebaut.',
        icon: <CheckCircle size={16} />,
        tags: ['v2.14.2'],
        compact: true,
        content: [
          {
            text: 'Freie Recherchetexte ohne URL, vollständige Themenwerkstatt in der Ideenmappe, kontrastfeste Textbausteine, zuverlässige Sponsor-Buchungsspeicherung, korrigiertes Sponsor-Dossier, vollständige Preislisten-PDFs sowie ein umfassendes In-App-Handbuch.',
          },
        ],
      },
      {
        id: 'v2-14-1',
        title: 'v2.14.1 · Wartungsupdate',
        summary: 'RedaktionsHub-Übernahme und Sponsoring-Dokumente verbessert.',
        icon: <Package size={16} />,
        tags: ['v2.14.1'],
        compact: true,
        content: [
          { text: 'Themenentwürfe und Textbausteine lassen sich in Episoden übernehmen; Sponsor-Adressen, Logos und individuelle Optionsnamen wurden ergänzt beziehungsweise korrigiert.' },
        ],
      },
      {
        id: 'v2-14-0',
        title: 'v2.14.0 · Workflow-Update',
        summary: 'Editor, Zusammenarbeit und Produktionsabläufe erweitert.',
        icon: <Package size={16} />,
        tags: ['v2.14.0'],
        compact: true,
        content: [
          { text: 'Inline-Bearbeitung, Vorschau, Kommentare, Änderungsverlauf, Audio-Zeitstempel und weitere Workflow-Funktionen wurden zusammengeführt.' },
        ],
      },
      {
        id: 'v2-12-13',
        title: 'v2.12.13 · Stabilität & Sponsoring',
        summary: 'Sponsoring-System und PDF-Layout-Übergabe stabilisiert.',
        icon: <Package size={16} />,
        tags: ['v2.12.13'],
        compact: true,
        content: [
          { text: 'PDF-Layout-Übergabe, Angebotsnummern-Einstellungen und zusätzliche Rollenberechtigungen wurden ergänzt.' },
        ],
      },
    ],
  },
];

function articleMatches(article: WikiArticle, query: string) {
  const searchable = [
    article.title,
    article.summary,
    ...article.tags,
    ...article.content.flatMap(section => [section.heading || '', section.text || '', section.tip || '', ...(section.list || [])]),
  ].join(' ').toLocaleLowerCase('de');
  return searchable.includes(query.toLocaleLowerCase('de'));
}

export default function WikiPage() {
  const [activeTab, setActiveTab] = useState('start');
  const [search, setSearch] = useState('');
  const [openArticles, setOpenArticles] = useState<Set<string>>(new Set(['erste-schritte']));

  const normalizedSearch = search.trim();
  const activeCategory = wikiData.find(category => category.id === activeTab) || wikiData[0];
  const visibleCategories = useMemo(() => {
    if (!normalizedSearch) return [activeCategory];
    return wikiData
      .map(category => ({
        ...category,
        articles: category.articles.filter(article => articleMatches(article, normalizedSearch)),
      }))
      .filter(category => category.articles.length > 0);
  }, [activeCategory, normalizedSearch]);

  const resultCount = visibleCategories.reduce((sum, category) => sum + category.articles.length, 0);

  const toggleArticle = (articleId: string) => {
    setOpenArticles(current => {
      const next = new Set(current);
      if (next.has(articleId)) next.delete(articleId);
      else next.add(articleId);
      return next;
    });
  };

  const selectCategory = (categoryId: string) => {
    setActiveTab(categoryId);
    setSearch('');
    const category = wikiData.find(item => item.id === categoryId);
    if (category?.articles[0]) setOpenArticles(new Set([category.articles[0].id]));
  };

  return (
    <div className="page-container p-4 sm:p-6">
      <div className="mb-6">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
              <BookOpen className="text-accent-purple" />
              PodCore Handbuch
            </h1>
            <p className="text-text-secondary mt-1">
              Endnutzer-Anleitungen und Nachschlagewerk für alle Bereiche von PodCore 2.16.55
            </p>
          </div>
          <div className="relative w-full lg:w-[28rem]">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              className="input w-full pl-10"
              placeholder="Funktion, Begriff oder Arbeitsschritt suchen …"
              aria-label="Handbuch durchsuchen"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-text-muted">
          <span className="px-2.5 py-1 rounded-full bg-surface-raised border border-surface-border">{wikiData.length} Bereiche</span>
          <span className="px-2.5 py-1 rounded-full bg-surface-raised border border-surface-border">
            {wikiData.reduce((sum, category) => sum + category.articles.length, 0)} Artikel
          </span>
          <span className="flex items-center gap-1"><Shield size={13} /> Mit „Admin“ gekennzeichnete Funktionen sind berechtigungsabhängig.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[17rem_minmax(0,1fr)] gap-6">
        <aside className="space-y-2 lg:sticky lg:top-4 lg:self-start">
          {wikiData.map(category => (
            <button
              key={category.id}
              onClick={() => selectCategory(category.id)}
              className={`w-full text-left rounded-xl border p-3 transition-all ${
                !normalizedSearch && activeTab === category.id
                  ? 'bg-accent-purple/10 border-accent-purple/40 shadow-sm'
                  : 'bg-surface-raised border-surface-border hover:border-text-muted/50 hover:bg-surface-overlay'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={category.color}>{category.icon}</span>
                <span className="font-medium text-text-primary flex-1">{category.label}</span>
                <span className="text-[11px] text-text-muted">{category.articles.length}</span>
              </div>
              <p className="text-xs text-text-muted mt-1.5 leading-relaxed">{category.description}</p>
            </button>
          ))}
        </aside>

        <main className="min-w-0">
          {normalizedSearch && (
            <div className="card p-4 mb-5 border-accent-purple/30 bg-accent-purple/5 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-text-primary">{resultCount} Treffer für „{normalizedSearch}“</p>
                <p className="text-xs text-text-muted mt-0.5">Die Suche berücksichtigt Titel, Beschreibung, Inhalte und Schlagwörter.</p>
              </div>
              <button onClick={() => setSearch('')} className="btn-secondary text-sm">Suche löschen</button>
            </div>
          )}

          {!normalizedSearch && (
            <div className="mb-5">
              <div className="flex items-center gap-2">
                <span className={activeCategory.color}>{activeCategory.icon}</span>
                <h2 className="text-xl font-bold text-text-primary">{activeCategory.label}</h2>
              </div>
              <p className="text-text-secondary mt-1">{activeCategory.description}</p>
            </div>
          )}

          {visibleCategories.length === 0 && (
            <div className="card p-10 text-center">
              <HelpCircle size={32} className="text-text-muted mx-auto mb-3" />
              <h2 className="text-lg font-semibold text-text-primary">Kein passender Eintrag gefunden</h2>
              <p className="text-text-secondary mt-1">Versuchen Sie einen kürzeren Begriff oder suchen Sie nach dem Namen eines Bereichs.</p>
            </div>
          )}

          <div className="space-y-7">
            {visibleCategories.map(category => (
              <section key={category.id} className="space-y-3">
                {normalizedSearch && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className={category.color}>{category.icon}</span>
                    <h2 className="text-lg font-semibold text-text-primary">{category.label}</h2>
                    <span className="text-xs text-text-muted">({category.articles.length})</span>
                  </div>
                )}

                {category.articles.map(article => {
                  const isOpen = Boolean(normalizedSearch) || openArticles.has(article.id);
                  return (
                    <article
                      key={article.id}
                      className={`card border-surface-border overflow-hidden ${article.compact ? 'shadow-none' : ''}`}
                    >
                      <button
                        onClick={() => toggleArticle(article.id)}
                        className={`w-full text-left flex items-start gap-3 hover:bg-surface-overlay transition-colors ${article.compact ? 'p-3.5' : 'p-5'}`}
                        aria-expanded={isOpen}
                      >
                        <span className={`mt-0.5 rounded-lg bg-surface-overlay text-accent-purple ${article.compact ? 'p-1.5' : 'p-2'}`}>
                          {article.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className={`font-bold text-text-primary ${article.compact ? 'text-base' : 'text-lg'}`}>{article.title}</span>
                            {article.adminOnly && (
                              <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full bg-accent-red/10 text-accent-red border border-accent-red/20">Admin</span>
                            )}
                          </span>
                          <span className={`block text-text-secondary mt-1 ${article.compact ? 'text-xs' : 'text-sm'}`}>{article.summary}</span>
                        </span>
                        {isOpen ? <ChevronDown size={18} className="text-text-muted mt-1" /> : <ChevronRight size={18} className="text-text-muted mt-1" />}
                      </button>

                      {isOpen && (
                        <div className={`border-t border-surface-border ${article.compact ? 'px-4 py-3' : 'px-5 py-5'}`}>
                          <div className={article.compact ? 'space-y-2' : 'space-y-5'}>
                            {article.content.map((section, index) => (
                              <div key={`${article.id}-${index}`} className="space-y-2">
                                {section.heading && <h3 className="font-semibold text-text-primary">{section.heading}</h3>}
                                {section.text && <p className="text-sm leading-6 text-text-secondary">{section.text}</p>}
                                {section.list && (
                                  <ul className="space-y-1.5 text-sm text-text-secondary">
                                    {section.list.map((item, itemIndex) => (
                                      <li key={`${article.id}-${index}-${itemIndex}`} className="flex items-start gap-2">
                                        <CheckCircle size={14} className="text-accent-green mt-1 flex-shrink-0" />
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                                {section.tip && (
                                  <div className="rounded-lg border border-accent-blue/20 bg-accent-blue/5 p-3 flex items-start gap-2 text-sm text-text-secondary">
                                    <HelpCircle size={16} className="text-accent-blue mt-0.5 flex-shrink-0" />
                                    <span><strong className="text-text-primary">Hinweis:</strong> {section.tip}</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                          {!article.compact && (
                            <div className="flex flex-wrap gap-1.5 mt-5 pt-4 border-t border-surface-border">
                              {article.tags.map(tag => (
                                <span key={tag} className="text-[10px] px-2 py-0.5 bg-surface-overlay text-text-muted rounded-full uppercase tracking-wider border border-surface-border">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </section>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

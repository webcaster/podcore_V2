# UX-, Editor- und PDF-Roadmap für PodCore v2.16.56

PodCore bleibt eine leistungsfähige Produktionsanwendung, soll aber den häufigen Weg vom Entwurf bis zur Abnahme mit weniger sichtbaren Entscheidungen führen. Die Recherche für diese Version wurde in fünf Bereichen durchgeführt: progressive Offenlegung, Writing-Editoren, Audio-/Medieneditoren, PDF-Qualität sowie Formulare und barrierearme Navigation.

## Priorisierte Entscheidungen

### 1. Schreiben und Datenintegrität zuerst
Der Episoden-Editor erhält ein sichtbares Speichermodell statt eines stillen Zustands: debounced Autosave nach einer kurzen Schreibpause, Speichern beim Wechsel des Arbeitsbereichs und ein zusätzlicher Versuch beim Wechsel des Dokuments in den Hintergrund. Der Status unterscheidet „Ungespeicherte Änderungen“, „Speichert …“, „Gespeichert um …“ und „Speichern fehlgeschlagen“. Der bestehende manuelle Speichern-Button und Strg/⌘+S bleiben erhalten.

Die Arbeitsbereiche bleiben flach. Kernfelder und nächste Schritte bleiben im Hauptfluss; seltene technische Optionen werden nicht in weitere Navigationsstufen verschachtelt. Abschnittswechsel dürfen Eingaben nicht verlieren und dürfen weder Fokus noch Scrollposition unerwartet verschieben.

### 2. Audio als nichtdestruktive Produktionsliste
Die vorhandenen Marker-, Kommentar-, PDF-, CSV- und JSON-Exporte bleiben kompatibel. Marker werden semantisch klarer behandelt: Punktmarker stehen für Ereignisse, Range-Marker für prüf- oder schneidbare Abschnitte. Exportdialoge müssen Quelle, Auswahl, Marker/Metadaten und mögliche Informationsverluste klar benennen. Die Audiodatei selbst wird nicht verändert.

### 3. PDF-Ausgabe als geprüfter Workflow
Die bestehenden benutzerdefinierten PDF-Layouts bleiben die gemeinsame Quelle für Episoden, Redaktionsbereiche und weitere Exporte. Die Exportauswahl wird um verständliche Profile und eine Preflight-Zusammenfassung erweitert, sobald der jeweilige Exportpfad dies unterstützt. Kritische Prüfungen betreffen Fonts/Glyphen, Seitennummerierung, Tabellenköpfe, Überläufe, Metadaten und die Trennung von Screen- und Print-Zielen. Eine PDF wird nicht als Ersatz für eine responsive Online-Darstellung behandelt.

### 4. Fehler, Fokus und Navigation
Formularfehler sollen am Feld und zusätzlich in einer fokussierbaren Zusammenfassung erscheinen. Labels bleiben sichtbar; Fehler werden nach Abschluss eines Feldes beziehungsweise beim Weitergehen angezeigt und erklären die Korrektur. Tastaturfokus, `aria-expanded`, `aria-controls`, `aria-current`, Skip-Link und ausreichend große Touch-Ziele bleiben verbindliche Abnahmekriterien.

### 5. Bewusst nicht in diesem Patch
Eine komplette Datenmodellmigration, ein neuer kollaborativer Rich-Text-Editor, destruktiver Audio-Schnitt, PDF/X-Preflight mit vollständigem ICC-Management und eine neue globale Navigation wären für ein Patch-Update zu riskant. Sie bleiben als nächste größere Arbeitspakete dokumentiert. Diese Version verbessert zuerst die vorhandenen Wege, ohne Rollen, Lizenzschutz, Offlinefähigkeit, Backups oder Berechtigungen neu zu modellieren.

## Konkrete Umsetzung in v2.16.56

- Autosave-Signale im Episoden-Editor mit debounce, `visibilitychange` und weiterhin sichtbarem manuellem Speicherstatus.
- Verständlichere Arbeitsstatusmeldung im Episoden-Editor und klare nächste Schritte zwischen den Tabs.
- Range-Marker mit Endzeit in der Media Library; bestehende Punktmarker und Exportformate bleiben rückwärtskompatibel.
- Schnittlisten-PDF mit typisiertem Bereich, Start, Ende und Dauer statt ausschließlich einzelner Zeitpunkte.
- PDF-Layout-Auswahl mit zugänglichem Label, Lade-/Fehlerstatus und erklärter Standardauswahl.
- Release-, README-, Wiki- und Aufgaben-Dokumentation aktualisieren.

## Quellen

[1]: https://www.nngroup.com/articles/progressive-disclosure/ "Nielsen Norman Group – Progressive Disclosure"
[2]: https://www.w3.org/WAI/tutorials/forms/instructions/ "W3C WAI – Form Instructions"
[3]: https://www.w3.org/WAI/tutorials/forms/notifications/ "W3C WAI – User Notification"
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event "MDN – Document visibilitychange event"
[5]: https://prosemirror.net/docs/guide/ "ProseMirror – Guide"
[6]: https://helpx.adobe.com/audition/desktop/editing-audio-files/markers.html "Adobe Audition – Working with markers"
[7]: https://helpx.adobe.com/audition/desktop/saving-and-exporting/saving-exporting-files1.html "Adobe Audition – Save and export audio files"
[8]: https://www.w3.org/WAI/media/av/ "W3C WAI – Making Audio and Video Media Accessible"
[9]: https://pdfa.org/pdfx-the-key-facts/ "PDF Association – PDF/X: The key facts"
[10]: https://www.w3.org/TR/WCAG20-TECHS/pdf "W3C WAI – PDF Techniques"
[11]: https://www.nngroup.com/articles/avoid-pdf-for-on-screen-reading/ "Nielsen Norman Group – Avoid PDF for On-Screen Reading"
[12]: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ "WAI-ARIA APG – Disclosure Pattern"

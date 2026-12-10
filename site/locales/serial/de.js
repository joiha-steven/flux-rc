// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Lux-RC Seriennummer auslesen: aus dem Blinken ablesen',
  'serial.metaDescription': 'Die Seriennummer einer Lux-RC-Lampe aus ihrem Blinken auslesen: tipp im Takt der Lampe mit oder gib die notierten Ziffern ein, und such die Nummer dann bei Lux-RC.',
  'serial.ogDescription': 'Zähl das Blinken deiner Lux-RC-Lampe und erhalte ihre Seriennummer, dann such sie bei Lux-RC. Kostenlos, im Browser, nichts wird gespeichert oder gesendet.',

  'serial.h1': 'Seriennummer einer Lux-RC-Lampe auslesen',
  'serial.lead': 'Eine Lux-RC-Lampe kann dir ihre Seriennummer durch Blinken verraten. Diese Seite zählt für dich mit: tipp im Takt mit oder gib die Ziffern ein, die du notiert hast. Nichts wird gespeichert oder gesendet.',
  'serial.how.title': 'So zeigt die Lampe ihre Seriennummer',
  'serial.enter.title': 'Ziffern eingeben',
  'serial.how.1': 'Versetz die Lampe mit der PIN in den Programmiermodus und programmier dann nicht.',
  'serial.how.2': 'Sie blinkt die Seriennummer Ziffer für Ziffer: Jede Ziffer sind 1 bis 9 schnelle Blitze, zwischen den Ziffern ist eine Pause. Eine 0 gibt es nicht.',
  'serial.how.3': 'Die Seriennummer wiederholt sich, du kannst also jederzeit einsteigen. Sie hat unterschiedliche Längen (31125, 173124, 221136).',
  'serial.howtoName': 'So liest du die Seriennummer einer Lux-RC-Lampe aus',
  'serial.noscript': 'Diese Seite braucht JavaScript, um das Blinken zu zählen.',
  'serial.footer.disclaimer': 'Fanprojekt, nicht mit Lux-RC verbunden. Die Suche ist nur ein Link zur Lux-RC-Website, den du selbst öffnest. Benutzung auf eigene Gefahr.',
  'serial.footer.back': 'Programmer öffnen',

  'serial.tabs.label': 'Wie willst du die Ziffern eingeben?',
  'serial.tab.read': 'Von der Lampe ablesen',
  'serial.tab.type': 'Notierte Ziffern eingeben',

  'serial.read.intro': 'Die Seite führt dich durch die PIN, dann tippst du bei jedem Blitz der Lampe. Sie sagt dir, wenn sie die Seriennummer zweimal gesehen hat.',
  'serial.read.start': 'Start',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': 'Lesen',
  'serial.ready.title': 'Mach dich bereit zum Auslesen',
  'serial.ready.away': 'Halt die Lampe vom Bildschirm weg: Diesmal brauchst du das blinkende Quadrat nicht.',
  'serial.ready.dark': 'Ein halbwegs dunkler Raum reicht: Du musst nur das Blinken sehen.',
  'serial.ready.wait': 'Nach der PIN blinkt die Lampe ihre Ziffern. Warte kurz und tipp dann im Takt der Blitze mit.',

  'serial.tap.title': 'Tipp im Takt der Blitze',
  'serial.tap.hint': 'Tipp bei jedem Blitz der Lampe, ab dem Moment, wo du gerade bist. Die meisten Seriennummern haben 5 oder 6 Ziffern: nach etwa einer Runde kannst du auf Stopp drücken und das Ergebnis sehen.',
  'serial.tap.area': 'Bei jedem Blitz der Lampe tippen',
  'serial.tap.areaKeys': 'Hier tippen oder Leertaste drücken',
  'serial.tap.undo': 'Letzten Tipp rückgängig',
  'serial.tap.deleteDigit': 'Letzte Ziffer löschen',
  'serial.tap.startOver': 'Neu anfangen',
  'serial.tap.stop': 'Stopp, Ergebnis zeigen',
  'serial.tap.resume': 'Weitertippen',
  'serial.tap.back': 'Zurück',
  'serial.digits.label': 'Bisher gelesene Ziffern',
  'serial.digits.none': 'Noch keine Ziffern',
  'serial.digits.pending': 'Ziffer läuft: {n} Tipps',
  'serial.digits.round': 'Runde {n}',

  'serial.status.collecting.tap': 'Ziffern gelesen: {n}, noch keine Wiederholung. Seriennummern haben meist 5–6 Ziffern; zweimal sehen dauert etwa 12 Ziffern.',
  'serial.status.start': 'Tipp bei jedem Blitz der Lampe.',
  'serial.status.collecting.text': 'Gib weiter ein: Die Seriennummer muss mindestens zweimal vorkommen.',
  'serial.status.likely': 'Sieht nach einer Seriennummer mit {n} Ziffern aus. Etwa {k} weitere zur Sicherheit.',
  'serial.status.confirmed.tap': 'Fertig, du kannst aufhören',
  'serial.status.confirmed.text': 'Gefunden',
  'serial.status.mismatch.tap': 'Zwei Runden passen nicht zusammen, tipp noch eine Runde',
  'serial.status.mismatch.text': 'Die Runden passen nicht zusammen. Prüf, ob eine Ziffer fehlt oder zu viel ist.',
  'serial.status.tooMany': 'Mehr als 9 Blitze bei einer Ziffer: rückgängig machen oder neu anfangen',

  'serial.text.label': 'Ziffern',
  'serial.text.hint': 'Gib die Ziffern so ein, wie du sie notiert hast, mindestens zwei Runden. Leerzeichen und Bindestriche sind in Ordnung; schreibst du eine Runde als Gruppe (31125 31125), weiß die Seite, wo die Seriennummer beginnt.',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': 'Ignoriert: {chars}. Eine Seriennummer hat nur die Ziffern 1 bis 9, keine 0 und keine Buchstaben.',
  'serial.text.count': '{n} Ziffern gelesen',

  'serial.result.title': 'Deine Seriennummer',
  'serial.result.copy': 'Kopieren',
  'serial.result.copied': 'Seriennummer kopiert',
  'serial.result.lookup': 'Bei Lux-RC nachschlagen',
  'serial.result.candidates': 'Wo die Seriennummer beginnt, ist unbekannt: {n} Möglichkeiten',
  'serial.result.candidatesHint': 'Die Lampe wiederholt die Seriennummer, ohne den Anfang zu markieren. Probier jede bei Lux-RC aus: Nur die richtige zeigt deine Lampe.',
  'serial.result.candidate': '{serial} bei Lux-RC nachschlagen',

  'serial.stop.title': 'Ergebnis',
  'serial.stop.notCertain': 'Noch nicht sicher',
  'serial.stop.likelyHint': 'Die Ziffern wiederholen sich nach {n}, aber die Seriennummer wurde noch nicht zweimal gesehen. Wo sie beginnt, ist unbekannt: probiere jede bei Lux-RC.',
  'serial.stop.raw': 'Die getippten Ziffern',
  'serial.stop.rawNote': 'Das stimmt, wenn du am Anfang der Seriennummer angefangen hast zu tippen. Zeigt Lux-RC kein Licht, tipp noch eine Runde.',
  'serial.stop.inconsistent': 'Die Taps passen nicht zusammen: keine Seriennummer wiederholt sich. Drück auf Neu anfangen und tipp noch einmal, langsam und gleichmäßig.',
  'serial.stop.notEnough': 'Noch nicht genug Ziffern.',
};

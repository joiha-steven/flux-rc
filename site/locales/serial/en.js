// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Lux-RC serial number reader: read it from the flashes',
  'serial.metaDescription': 'Read the serial number of a Lux-RC light from its flashes: tap along with the light or type the digits you wrote down, and look the serial up on Lux-RC.',
  'serial.ogDescription': 'Count the flashes of your Lux-RC light and get its serial number, then look it up on Lux-RC. Free, in your browser, nothing is stored or sent.',

  'serial.h1': 'Read the serial number of a Lux-RC light',
  'serial.lead': 'A Lux-RC light can tell you its serial number with flashes. This page counts them for you: tap along, or type the digits you wrote down. Nothing is stored or sent.',
  'serial.how.title': 'How the light shows its serial',
  'serial.enter.title': 'Enter the digits',
  'serial.how.1': 'Put the light into programming mode with the programming PIN, then do not program it.',
  'serial.how.2': 'It flashes the serial digit by digit: each digit is 1 to 9 quick flashes, with a pause between digits. There is no 0.',
  'serial.how.3': 'The serial repeats, so you can join at any time. Serials have different lengths (31125, 173124, 221136).',
  'serial.howtoName': 'How to read the serial number of a Lux-RC light',
  'serial.noscript': 'This page needs JavaScript to count the flashes.',
  'serial.footer.disclaimer': 'Fan-made and not affiliated with Lux-RC. The lookup is a link to the Lux-RC website that you open yourself. Use everything at your own risk.',
  'serial.footer.back': 'Open the programmer',

  'serial.tabs.label': 'How do you want to enter the digits?',
  'serial.tab.read': 'Read from the light',
  'serial.tab.type': 'Type what you wrote down',

  'serial.read.intro': 'The page walks you through the PIN, then you tap each time the light flashes. It tells you when it has seen the serial twice.',
  'serial.read.start': 'Start',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': 'Read',
  'serial.ready.title': 'Get ready to read the serial',
  'serial.ready.away': 'Keep the light away from the screen: this time it does not need the flashing square.',
  'serial.ready.dark': 'A dark-ish room is fine: you only need to see the light blink.',
  'serial.ready.wait': 'After the PIN the light blinks its digits. Wait for it, then tap along with the flashes.',

  'serial.tap.title': 'Tap along with the flashes',
  'serial.tap.hint': 'Tap each time the light flashes, from wherever it is now. Most serials are 5 or 6 digits: after about one round you can press Stop and see the result.',
  'serial.tap.area': 'Tap each time the light flashes',
  'serial.tap.areaKeys': 'Tap here, or press Space',
  'serial.tap.undo': 'Undo last tap',
  'serial.tap.deleteDigit': 'Delete last digit',
  'serial.tap.startOver': 'Start over',
  'serial.tap.stop': 'Stop and see result',
  'serial.tap.resume': 'Keep tapping',
  'serial.tap.back': 'Back',
  'serial.digits.label': 'Digits read so far',
  'serial.digits.none': 'No digits yet',
  'serial.digits.pending': 'Digit in progress: {n} taps',
  'serial.digits.round': 'Round {n}',

  'serial.status.collecting.tap': 'Digits read: {n}, no repeat yet. Serials are usually 5–6 digits; seeing one twice takes about 12 digits.',
  'serial.status.start': 'Tap each time the light flashes.',
  'serial.status.collecting.text': 'Keep typing: the serial has to appear at least twice.',
  'serial.status.likely': 'Looks like a {n}-digit serial. About {k} more to be sure.',
  'serial.status.confirmed.tap': 'Done, you can stop',
  'serial.status.confirmed.text': 'Found it',
  'serial.status.mismatch.tap': 'Two rounds don\'t match, tap one more round',
  'serial.status.mismatch.text': 'The rounds don\'t match. Check for a missing or extra digit.',
  'serial.status.tooMany': 'More than 9 flashes in one digit: undo or start over',

  'serial.text.label': 'Digits',
  'serial.text.hint': 'Type or paste the digits as you wrote them down, at least two rounds. Spaces and dashes are fine; if you wrote one round as a group (31125 31125), that tells the page where the serial starts.',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': 'Ignored: {chars}. A serial has only the digits 1 to 9, there is no 0 and no letters.',
  'serial.text.count': '{n} digits read',

  'serial.result.title': 'Your serial',
  'serial.result.copy': 'Copy',
  'serial.result.copied': 'Serial copied',
  'serial.result.lookup': 'Look it up on Lux-RC',
  'serial.result.candidates': 'Where the serial starts is not known: {n} possibilities',
  'serial.result.candidatesHint': 'The light repeats the serial without marking its start. Try each one on Lux-RC: only the right one shows your light.',
  'serial.result.candidate': 'Look up {serial} on Lux-RC',

  'serial.stop.title': 'Result',
  'serial.stop.notCertain': 'Not certain yet',
  'serial.stop.likelyHint': 'The digits repeat after {n}, but the serial has not been seen twice. Where it starts is not known: try each one on Lux-RC.',
  'serial.stop.raw': 'The digits you tapped',
  'serial.stop.rawNote': 'This is right if you started tapping at the start of the serial. If Lux-RC shows no light, tap one more round.',
  'serial.stop.inconsistent': 'The taps look inconsistent: no serial repeats in them. Press Start over and tap again, slowly and evenly.',
  'serial.stop.notEnough': 'Not enough digits yet.',
};

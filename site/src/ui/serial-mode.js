// The Program screen mode of the serial reader (docs/design.md "Modes (final step)"): the programmer's own switch, get-ready and PIN
// steps with serial wording, then the tap reader instead of the flashing square. No GIF is needed.
import { tapReaderView } from './serial-tap.js';
import { t } from './i18n.js';

/** `onDigits(text)` gets the digits read so far when the tap reader is left. */
export function serialMode(onDigits) {
  return {
    finalStep: (ctx) => tapReaderView(ctx, onDigits),
    stepKeys: ['program.step.switch', 'program.step.ready', 'program.step.pin', 'serial.step.read'],
    noSwitchTip: true, // the ready tips above already end with the wait-for-the-light tip
    readyTitle: 'serial.ready.title',
    readyTips: [['closer', t('serial.ready.away')], ['moon', t('serial.ready.dark')], ['power', t('serial.ready.wait')]],
  };
}

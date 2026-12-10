// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Серийный номер фонаря Lux-RC: как узнать по вспышкам',
  'serial.metaDescription': 'Узнайте серийный номер фонаря Lux-RC по его вспышкам: нажимайте в такт свету или введите записанные цифры, а потом проверьте номер на сайте Lux-RC.',
  'serial.ogDescription': 'Сосчитайте вспышки фонаря Lux-RC, получите серийный номер и проверьте его на сайте Lux-RC. Бесплатно, прямо в браузере, ничего не сохраняется и не отправляется.',

  'serial.h1': 'Как узнать серийный номер фонаря Lux-RC',
  'serial.lead': 'Фонарь Lux-RC умеет сообщать свой серийный номер вспышками. Эта страница считает их за вас: нажимайте в такт или введите цифры, которые записали. Ничего не сохраняется и не отправляется.',
  'serial.how.title': 'Как фонарь показывает серийный номер',
  'serial.enter.title': 'Ввод цифр',
  'serial.how.1': 'Переведите фонарь в режим программирования с помощью PIN и дальше ничего не программируйте.',
  'serial.how.2': 'Он мигает серийным номером по цифрам: каждая цифра — от 1 до 9 быстрых вспышек, между цифрами пауза. Нуля нет.',
  'serial.how.3': 'Номер повторяется по кругу, так что подключиться можно в любой момент. Длина номеров разная (31125, 173124, 221136).',
  'serial.howtoName': 'Как прочитать серийный номер фонаря Lux-RC',
  'serial.noscript': 'Чтобы считать вспышки, странице нужен JavaScript.',
  'serial.footer.disclaimer': 'Фанатский проект, не связанный с Lux-RC. Поиск — это ссылка на сайт Lux-RC, которую вы открываете сами. Всё на ваш страх и риск.',
  'serial.footer.back': 'Открыть программатор',

  'serial.tabs.label': 'Как вы хотите ввести цифры?',
  'serial.tab.read': 'Считать с фонаря',
  'serial.tab.type': 'Ввести записанное',

  'serial.read.intro': 'Страница проведёт вас через PIN, а потом вы нажимаете на каждую вспышку фонаря. Когда увидит номер дважды, она сообщит.',
  'serial.read.start': 'Старт',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': 'Чтение',
  'serial.ready.title': 'Подготовьтесь к чтению номера',
  'serial.ready.away': 'Уберите фонарь от экрана: на этот раз мигающий квадрат не нужен.',
  'serial.ready.dark': 'Подойдёт и полумрак: нужно лишь видеть, как мигает фонарь.',
  'serial.ready.wait': 'После PIN фонарь начнёт мигать цифрами. Дождитесь и нажимайте в такт вспышкам.',

  'serial.tap.title': 'Нажимайте в такт вспышкам',
  'serial.tap.hint': 'Нажимайте при каждой вспышке фонаря, с того места, где он сейчас. Серийные номера обычно из 5–6 цифр: примерно через один круг можно нажать «Стоп» и увидеть результат.',
  'serial.tap.area': 'Нажимайте на каждую вспышку',
  'serial.tap.areaKeys': 'Нажмите сюда или клавишу «Пробел»',
  'serial.tap.undo': 'Отменить последнее нажатие',
  'serial.tap.deleteDigit': 'Удалить последнюю цифру',
  'serial.tap.startOver': 'Начать заново',
  'serial.tap.stop': 'Стоп, показать результат',
  'serial.tap.resume': 'Продолжить',
  'serial.tap.back': 'Назад',
  'serial.digits.label': 'Прочитанные цифры',
  'serial.digits.none': 'Цифр пока нет',
  'serial.digits.pending': 'Текущая цифра: {n} нажатий',
  'serial.digits.round': 'Круг {n}',

  'serial.status.collecting.tap': 'Прочитано цифр: {n}, повтора пока нет. Серийные номера обычно из 5–6 цифр; чтобы увидеть номер дважды, нужно около 12 цифр.',
  'serial.status.start': 'Нажимайте при каждой вспышке фонаря.',
  'serial.status.collecting.text': 'Продолжайте вводить: номер должен встретиться минимум дважды.',
  'serial.status.likely': 'Похоже на серийный номер из {n} цифр. Для уверенности нужно ещё около {k}.',
  'serial.status.confirmed.tap': 'Готово, можно останавливаться',
  'serial.status.confirmed.text': 'Нашли',
  'serial.status.mismatch.tap': 'Два круга не совпали, нажмите ещё один круг',
  'serial.status.mismatch.text': 'Круги не совпадают. Проверьте, нет ли пропущенной или лишней цифры.',
  'serial.status.tooMany': 'В одной цифре больше 9 вспышек: отмените или начните заново',

  'serial.text.label': 'Цифры',
  'serial.text.hint': 'Введите или вставьте цифры так, как записали, минимум два круга. Пробелы и дефисы не мешают; если вы записали круг одной группой (31125 31125), страница поймёт, где начинается серийный номер.',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': 'Пропущено: {chars}. В серийном номере только цифры от 1 до 9: нуля и букв нет.',
  'serial.text.count': 'Прочитано цифр: {n}',

  'serial.result.title': 'Ваш серийный номер',
  'serial.result.copy': 'Копировать',
  'serial.result.copied': 'Номер скопирован',
  'serial.result.lookup': 'Проверить на Lux-RC',
  'serial.result.candidates': 'Неизвестно, где начинается номер: вариантов {n}',
  'serial.result.candidatesHint': 'Фонарь повторяет номер, не отмечая начало. Попробуйте каждый вариант на Lux-RC: ваш фонарь покажет только правильный.',
  'serial.result.candidate': 'Проверить {serial} на Lux-RC',

  'serial.stop.title': 'Результат',
  'serial.stop.notCertain': 'Пока не уверены',
  'serial.stop.likelyHint': 'Цифры повторяются через {n}, но серийный номер ещё не виден дважды. Где он начинается, неизвестно: проверьте каждый вариант на Lux-RC.',
  'serial.stop.raw': 'Нажатые вами цифры',
  'serial.stop.rawNote': 'Это верно, если вы начали нажимать с начала серийного номера. Если Lux-RC не показывает фонарь, нажмите ещё один круг.',
  'serial.stop.inconsistent': 'Нажатия не согласуются: ни один серийный номер не повторяется. Нажмите «Начать заново» и нажимайте медленно и ровно.',
  'serial.stop.notEnough': 'Пока недостаточно цифр.',
};

// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Lux-RC 손전등 시리얼 번호 확인: 깜빡임으로 읽기',
  'serial.metaDescription': 'Lux-RC 손전등의 시리얼 번호를 깜빡임으로 읽어 보세요. 불빛에 맞춰 탭하거나 적어 둔 숫자를 입력하면, Lux-RC에서 조회할 수 있어요.',
  'serial.ogDescription': 'Lux-RC 손전등의 깜빡임을 세어 시리얼 번호를 알아내고 Lux-RC에서 조회하세요. 무료이고 브라우저에서만 동작하며, 저장하거나 전송하는 건 없어요.',

  'serial.h1': 'Lux-RC 손전등 시리얼 번호 읽기',
  'serial.lead': 'Lux-RC 라이트는 깜빡임으로 시리얼 번호를 알려 줘요. 이 페이지가 대신 세어 주니, 깜빡임에 맞춰 탭하거나 적어 둔 숫자를 입력하세요. 저장하거나 전송하는 건 없어요.',
  'serial.how.title': '라이트가 시리얼을 보여 주는 방식',
  'serial.enter.title': '숫자 입력',
  'serial.how.1': 'PIN으로 라이트를 프로그래밍 모드로 만든 다음, 프로그래밍은 하지 마세요.',
  'serial.how.2': '시리얼을 한 자리씩 깜빡여요. 한 자리는 빠른 깜빡임 1~9번이고, 자리 사이에는 쉬는 틈이 있어요. 0은 없어요.',
  'serial.how.3': '시리얼은 계속 반복되니 언제 들어와도 돼요. 시리얼 길이는 제각각이에요 (31125, 173124, 221136).',
  'serial.howtoName': 'Lux-RC 손전등의 시리얼 번호 읽는 방법',
  'serial.noscript': '깜빡임을 세려면 JavaScript가 필요해요.',
  'serial.footer.disclaimer': '팬이 만든 페이지로 Lux-RC와는 관계가 없어요. 조회는 Lux-RC 웹사이트로 가는 링크이고, 직접 열어야 해요. 사용에 따른 책임은 본인에게 있어요.',
  'serial.footer.back': '프로그래머 열기',

  'serial.tabs.label': '숫자를 어떻게 입력할까요?',
  'serial.tab.read': '라이트에서 읽기',
  'serial.tab.type': '적어 둔 숫자 입력',

  'serial.read.intro': '페이지의 안내대로 PIN을 넣은 뒤, 라이트가 깜빡일 때마다 탭하세요. 시리얼을 두 번 확인하면 알려 줘요.',
  'serial.read.start': '시작',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': '읽기',
  'serial.ready.title': '시리얼 읽을 준비',
  'serial.ready.away': '라이트를 화면에서 떨어뜨려 두세요. 이번에는 깜빡이는 사각형이 필요 없어요.',
  'serial.ready.dark': '조금 어두운 방이면 충분해요. 라이트가 깜빡이는 것만 보이면 돼요.',
  'serial.ready.wait': 'PIN을 넣으면 라이트가 숫자를 깜빡여요. 시작할 때까지 기다렸다가 깜빡임에 맞춰 탭하세요.',

  'serial.tap.title': '깜빡임에 맞춰 탭하기',
  'serial.tap.hint': '조명이 깜박일 때마다 지금 위치에서 탭하세요. 시리얼은 대개 5~6자리라서, 한 바퀴쯤 탭한 뒤 \'중지하고 결과 보기\'를 누르면 됩니다.',
  'serial.tap.area': '라이트가 깜빡일 때마다 탭',
  'serial.tap.areaKeys': '여기를 탭하거나 스페이스바',
  'serial.tap.undo': '마지막 탭 취소',
  'serial.tap.deleteDigit': '마지막 숫자 삭제',
  'serial.tap.startOver': '처음부터 다시',
  'serial.tap.stop': '중지하고 결과 보기',
  'serial.tap.resume': '계속 탭',
  'serial.tap.back': '뒤로',
  'serial.digits.label': '지금까지 읽은 숫자',
  'serial.digits.none': '아직 숫자가 없어요',
  'serial.digits.pending': '읽는 중인 숫자: {n}번 탭',
  'serial.digits.round': '{n}회전',

  'serial.status.collecting.tap': '읽은 자리 수: {n}, 아직 반복 없음. 시리얼은 보통 5~6자리이며, 두 번 확인하려면 약 12자리가 필요합니다.',
  'serial.status.start': '조명이 깜박일 때마다 탭하세요.',
  'serial.status.collecting.text': '계속 입력하세요. 시리얼이 적어도 두 번은 나와야 해요.',
  'serial.status.likely': '{n}자리 시리얼로 보입니다. 확실히 하려면 약 {k}자리 더 필요합니다.',
  'serial.status.confirmed.tap': '완료, 그만 탭해도 돼요',
  'serial.status.confirmed.text': '찾았어요',
  'serial.status.mismatch.tap': '두 바퀴가 서로 달라요. 한 바퀴 더 탭하세요',
  'serial.status.mismatch.text': '바퀴마다 숫자가 달라요. 빠졌거나 더 들어간 숫자가 없는지 확인하세요.',
  'serial.status.tooMany': '한 자리에서 9번을 넘게 깜빡였어요. 취소하거나 처음부터 다시 하세요',

  'serial.text.label': '숫자',
  'serial.text.hint': '적어 둔 숫자를 그대로 입력하거나 붙여 넣으세요(두 바퀴 이상). 공백과 하이픈은 있어도 됩니다. 한 바퀴를 한 묶음으로 적었다면(31125 31125) 시리얼이 어디서 시작하는지 알 수 있습니다.',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': '무시한 문자: {chars}. 시리얼에는 1~9 숫자만 있고, 0이나 글자는 없어요.',
  'serial.text.count': '{n}자리 읽음',

  'serial.result.title': '내 시리얼',
  'serial.result.copy': '복사',
  'serial.result.copied': '시리얼을 복사했어요',
  'serial.result.lookup': 'Lux-RC에서 조회',
  'serial.result.candidates': '시리얼이 어디서 시작하는지 알 수 없어요: 후보 {n}개',
  'serial.result.candidatesHint': '라이트는 시작 지점을 표시하지 않고 시리얼을 반복해요. Lux-RC에서 하나씩 시도해 보세요. 맞는 것만 내 라이트가 나와요.',
  'serial.result.candidate': 'Lux-RC에서 {serial} 조회',

  'serial.stop.title': '결과',
  'serial.stop.notCertain': '아직 확실하지 않음',
  'serial.stop.likelyHint': '숫자가 {n}자리마다 반복되지만 시리얼 전체를 두 번 보지는 못했습니다. 시작 위치를 알 수 없으니 각각 Lux-RC에서 시도해 보세요.',
  'serial.stop.raw': '탭한 숫자',
  'serial.stop.rawNote': '시리얼의 맨 처음부터 탭했다면 맞는 값입니다. Lux-RC에 조명이 나오지 않으면 한 바퀴 더 탭하세요.',
  'serial.stop.inconsistent': '탭이 서로 맞지 않습니다. 반복되는 시리얼이 없습니다. \'처음부터 다시\'를 누르고 천천히 일정하게 다시 탭하세요.',
  'serial.stop.notEnough': '아직 자리 수가 부족합니다.',
};

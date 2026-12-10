// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Lux-RC ライトのシリアル番号を確認：点滅から読み取り',
  'serial.metaDescription': 'Lux-RC ライトのシリアル番号を点滅から読み取れます。点滅に合わせてタップするか、メモした数字を入力して、Lux-RC でシリアルを検索できます。',
  'serial.ogDescription': 'Lux-RC ライトの点滅を数えてシリアル番号を調べ、Lux-RC で検索できます。無料、ブラウザ内で完結し、何も保存・送信しません。',

  'serial.h1': 'Lux-RC ライトのシリアル番号を読み取る',
  'serial.lead': 'Lux-RC のライトは、点滅でシリアル番号を教えてくれます。このページが数えるので、点滅に合わせてタップするか、メモした数字を入力してください。何も保存・送信しません。',
  'serial.how.title': 'ライトがシリアルを表示する仕組み',
  'serial.enter.title': '数字を入力する',
  'serial.how.1': 'PIN でライトを書き込みモードにし、そのあとは書き込みをしません。',
  'serial.how.2': 'シリアルを1桁ずつ点滅で表示します。1桁は1〜9回の素早い点滅で、桁と桁の間に間があります。0 はありません。',
  'serial.how.3': 'シリアルは繰り返されるので、途中から読み始めても大丈夫です。桁数はライトによって違います（31125、173124、221136）。',
  'serial.howtoName': 'Lux-RC ライトのシリアル番号の読み取り方',
  'serial.noscript': '点滅を数えるには JavaScript が必要です。',
  'serial.footer.disclaimer': 'ファンが作った非公式ページで、Lux-RC とは無関係です。検索は Lux-RC サイトへのリンクで、ご自身で開きます。ご利用は自己責任でお願いします。',
  'serial.footer.back': 'プログラマーを開く',

  'serial.tabs.label': '数字はどの方法で入力しますか？',
  'serial.tab.read': 'ライトから読み取る',
  'serial.tab.type': 'メモを入力する',

  'serial.read.intro': 'ページの案内で PIN を入力し、ライトが光るたびにタップします。シリアルを2周分確認できたらお知らせします。',
  'serial.read.start': '開始',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': '読み取り',
  'serial.ready.title': 'シリアルの読み取り準備',
  'serial.ready.away': 'ライトを画面から離してください。今回は点滅する四角は使いません。',
  'serial.ready.dark': '少し暗い部屋で十分です。ライトの点滅が見えれば大丈夫です。',
  'serial.ready.wait': 'PIN のあと、ライトが数字を点滅させます。始まるまで待って、点滅に合わせてタップしてください。',

  'serial.tap.title': '点滅に合わせてタップ',
  'serial.tap.hint': 'ライトが光るたびに、今の位置からタップしてください。シリアルは5〜6桁が多く、1周ほどで「停止して結果を見る」を押せます。',
  'serial.tap.area': 'ライトが光るたびにタップ',
  'serial.tap.areaKeys': 'ここをタップ、またはスペースキー',
  'serial.tap.undo': '直前のタップを取り消す',
  'serial.tap.deleteDigit': '最後の桁を削除',
  'serial.tap.startOver': '最初からやり直す',
  'serial.tap.stop': '停止して結果を見る',
  'serial.tap.resume': 'タップを続ける',
  'serial.tap.back': '戻る',
  'serial.digits.label': 'ここまでに読み取った数字',
  'serial.digits.none': 'まだ数字がありません',
  'serial.digits.pending': '読み取り中の桁：{n} タップ',
  'serial.digits.round': '{n} 周目',

  'serial.status.collecting.tap': '読み取った桁数: {n}、まだ繰り返しなし。シリアルは通常5〜6桁で、2回確認するには約12桁が必要です。',
  'serial.status.start': 'ライトが光るたびにタップしてください。',
  'serial.status.collecting.text': '入力を続けてください。シリアルが少なくとも2回出てくる必要があります。',
  'serial.status.likely': '{n} 桁のシリアルのようです。確認まであと約 {k} 桁です。',
  'serial.status.confirmed.tap': '完了です。やめて大丈夫です',
  'serial.status.confirmed.text': '見つかりました',
  'serial.status.mismatch.tap': '2周が一致しません。もう1周タップしてください',
  'serial.status.mismatch.text': '周ごとの数字が一致しません。桁の抜けや余分がないか確認してください。',
  'serial.status.tooMany': '1桁で9回を超える点滅です。取り消すか、やり直してください',

  'serial.text.label': '数字',
  'serial.text.hint': '書き留めた数字をそのまま入力するか貼り付けてください（2周以上）。スペースやハイフンがあっても構いません。1周分をまとめて書いてあれば（31125 31125）、シリアルの始まりがわかります。',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': '無視した文字：{chars}。シリアルには 1〜9 の数字だけが使われ、0 や文字はありません。',
  'serial.text.count': '{n} 桁を読み取りました',

  'serial.result.title': 'シリアル番号',
  'serial.result.copy': 'コピー',
  'serial.result.copied': 'シリアルをコピーしました',
  'serial.result.lookup': 'Lux-RC で検索',
  'serial.result.candidates': 'シリアルの開始位置が分かりません：{n} 通りの候補があります',
  'serial.result.candidatesHint': 'ライトは開始位置を示さずにシリアルを繰り返します。Lux-RC で順に試してください。正しいものだけがあなたのライトを表示します。',
  'serial.result.candidate': '{serial} を Lux-RC で検索',

  'serial.stop.title': '結果',
  'serial.stop.notCertain': 'まだ確実ではありません',
  'serial.stop.likelyHint': '{n} 桁ごとに繰り返していますが、シリアル全体はまだ2回見えていません。開始位置は不明です。それぞれを Lux-RC で試してください。',
  'serial.stop.raw': 'タップした数字',
  'serial.stop.rawNote': 'シリアルの先頭からタップを始めていれば、これが正解です。Lux-RC でライトが表示されない場合は、もう1周タップしてください。',
  'serial.stop.inconsistent': 'タップが一致していません。繰り返すシリアルが見つかりません。「最初からやり直す」を押して、ゆっくり均等にタップしてください。',
  'serial.stop.notEnough': '桁数がまだ足りません。',
};

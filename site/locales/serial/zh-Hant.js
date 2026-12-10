// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Lux-RC 手電筒序號查詢：依閃光讀出序號',
  'serial.metaDescription': '依閃光讀出 Lux-RC 手電筒的序號：跟著手電筒的閃光點按，或輸入你記下的數字，再到 Lux-RC 查詢序號。',
  'serial.ogDescription': '數一數 Lux-RC 手電筒的閃光，得到序號，再到 Lux-RC 查詢。免費，在瀏覽器裡完成，不儲存也不上傳任何內容。',

  'serial.h1': '讀取 Lux-RC 手電筒的序號',
  'serial.lead': 'Lux-RC 手電筒可以用閃光告訴你它的序號。這個頁面幫你數：跟著閃光點按，或輸入你記下的數字。不儲存，也不上傳任何內容。',
  'serial.how.title': '手電筒如何顯示序號',
  'serial.enter.title': '輸入數字',
  'serial.how.1': '用 PIN 讓手電筒進入寫入模式，然後不要寫入。',
  'serial.how.2': '它會一位一位地閃出序號：每一位是 1 到 9 下快閃，位與位之間有停頓。沒有 0。',
  'serial.how.3': '序號會循環重複，所以隨時都可以開始讀。序號長度不一（31125、173124、221136）。',
  'serial.howtoName': '如何讀取 Lux-RC 手電筒的序號',
  'serial.noscript': '這個頁面需要 JavaScript 才能數閃光。',
  'serial.footer.disclaimer': '玩家自製，與 Lux-RC 無關。查詢只是連到 Lux-RC 網站的連結，由你自己開啟。使用風險自負。',
  'serial.footer.back': '開啟寫入工具',

  'serial.tabs.label': '你想怎麼輸入數字？',
  'serial.tab.read': '從手電筒讀取',
  'serial.tab.type': '輸入記下的數字',

  'serial.read.intro': '頁面會帶你輸入 PIN，然後手電筒每閃一下你就點一下。看到序號出現兩遍後，頁面會告訴你。',
  'serial.read.start': '開始',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': '讀取',
  'serial.ready.title': '準備讀取序號',
  'serial.ready.away': '把手電筒拿離螢幕：這次不需要閃爍的方塊。',
  'serial.ready.dark': '稍暗的房間就行：只要看得清手電筒閃就可以。',
  'serial.ready.wait': '輸入 PIN 後，手電筒會閃出各位數字。等它開始，然後跟著閃光點按。',

  'serial.tap.title': '跟著閃光點按',
  'serial.tap.hint': '燈每閃一下就點一下，從它目前的位置開始。序號多為 5 或 6 位：點完大約一輪後，就可以按「停止並查看結果」。',
  'serial.tap.area': '手電筒每閃一下就點一下',
  'serial.tap.areaKeys': '點這裡，或按空白鍵',
  'serial.tap.undo': '復原上一次點按',
  'serial.tap.deleteDigit': '刪除最後一位',
  'serial.tap.startOver': '重新開始',
  'serial.tap.stop': '停止並查看結果',
  'serial.tap.resume': '繼續點',
  'serial.tap.back': '返回',
  'serial.digits.label': '目前讀到的數字',
  'serial.digits.none': '還沒有數字',
  'serial.digits.pending': '正在讀的一位：點了 {n} 下',
  'serial.digits.round': '第 {n} 輪',

  'serial.status.collecting.tap': '已讀 {n} 位，尚未發現重複。序號通常為 5–6 位；要看到兩遍大約需要 12 位。',
  'serial.status.start': '燈每閃一下就點一下。',
  'serial.status.collecting.text': '繼續輸入：序號至少要出現兩遍。',
  'serial.status.likely': '看起來是 {n} 位序號。還需約 {k} 位才能確定。',
  'serial.status.confirmed.tap': '完成，可以停了',
  'serial.status.confirmed.text': '找到了',
  'serial.status.mismatch.tap': '兩輪對不上，再點一輪',
  'serial.status.mismatch.text': '各輪對不上。檢查是不是少了或多了某一位。',
  'serial.status.tooMany': '一位裡閃了超過 9 下：請復原或重新開始',

  'serial.text.label': '數字',
  'serial.text.hint': '照你記下的樣子輸入或貼上數字，至少兩輪。空格和短橫線都沒關係；如果你把一輪寫成一組（31125 31125），頁面就能知道序號從哪裡開始。',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': '已忽略：{chars}。序號只有 1 到 9 這些數字，沒有 0，也沒有字母。',
  'serial.text.count': '已讀取 {n} 位',

  'serial.result.title': '你的序號',
  'serial.result.copy': '複製',
  'serial.result.copied': '已複製序號',
  'serial.result.lookup': '到 Lux-RC 查詢',
  'serial.result.candidates': '不知道序號從哪一位開始：有 {n} 種可能',
  'serial.result.candidatesHint': '手電筒重複序號時不會標出起點。到 Lux-RC 逐個試：只有正確的那個才會顯示你的手電筒。',
  'serial.result.candidate': '到 Lux-RC 查詢 {serial}',

  'serial.stop.title': '結果',
  'serial.stop.notCertain': '還不確定',
  'serial.stop.likelyHint': '數字每 {n} 位重複一次，但序號還沒有完整出現兩遍。不知道從哪裡開始：請在 Lux-RC 上逐個試試。',
  'serial.stop.raw': '你點出的數字',
  'serial.stop.rawNote': '如果你是從序號開頭開始點的，這就是正確的。如果 Lux-RC 沒有顯示這盞燈，請再多點一輪。',
  'serial.stop.inconsistent': '點擊記錄前後不一致，找不到重複的序號。請按「重新開始」，再慢一點、均勻地點。',
  'serial.stop.notEnough': '數字還不夠。',
};

// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Lux-RC 手电序列号查询：根据闪光读出序列号',
  'serial.metaDescription': '根据闪光读出 Lux-RC 手电的序列号：跟着手电的闪光点按，或输入你记下的数字，再到 Lux-RC 查询序列号。',
  'serial.ogDescription': '数一数 Lux-RC 手电的闪光，得到序列号，再到 Lux-RC 查询。免费，在浏览器里完成，不保存也不上传任何内容。',

  'serial.h1': '读取 Lux-RC 手电的序列号',
  'serial.lead': 'Lux-RC 手电可以用闪光告诉你它的序列号。这个页面帮你数：跟着闪光点按，或输入你记下的数字。不保存，也不上传任何内容。',
  'serial.how.title': '手电如何显示序列号',
  'serial.enter.title': '输入数字',
  'serial.how.1': '用 PIN 让手电进入写入模式，然后不要写入。',
  'serial.how.2': '它会一位一位地闪出序列号：每一位是 1 到 9 下快闪，位与位之间有停顿。没有 0。',
  'serial.how.3': '序列号会循环重复，所以随时都可以开始读。序列号长度不一（31125、173124、221136）。',
  'serial.howtoName': '如何读取 Lux-RC 手电的序列号',
  'serial.noscript': '这个页面需要 JavaScript 才能数闪光。',
  'serial.footer.disclaimer': '爱好者自制，与 Lux-RC 无关。查询只是指向 Lux-RC 网站的链接，由你自己打开。使用风险自负。',
  'serial.footer.back': '打开编程器',

  'serial.tabs.label': '你想怎么输入数字？',
  'serial.tab.read': '从手电读取',
  'serial.tab.type': '输入记下的数字',

  'serial.read.intro': '页面会带你输入 PIN，然后手电每闪一下你就点一下。看到序列号出现两遍后，页面会告诉你。',
  'serial.read.start': '开始',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': '读取',
  'serial.ready.title': '准备读取序列号',
  'serial.ready.away': '把手电拿离屏幕：这次不需要闪烁的方块。',
  'serial.ready.dark': '稍暗的房间就行：只要能看清手电闪就可以。',
  'serial.ready.wait': '输入 PIN 后，手电会闪出各位数字。等它开始，然后跟着闪光点按。',

  'serial.tap.title': '跟着闪光点按',
  'serial.tap.hint': '灯每闪一下就点一下，从它当前的位置开始。序列号多为 5 或 6 位：点完大约一轮后，就可以按“停止并查看结果”。',
  'serial.tap.area': '手电每闪一下就点一下',
  'serial.tap.areaKeys': '点这里，或按空格键',
  'serial.tap.undo': '撤销上一次点按',
  'serial.tap.deleteDigit': '删除最后一位',
  'serial.tap.startOver': '重新开始',
  'serial.tap.stop': '停止并查看结果',
  'serial.tap.resume': '继续点',
  'serial.tap.back': '返回',
  'serial.digits.label': '目前读到的数字',
  'serial.digits.none': '还没有数字',
  'serial.digits.pending': '正在读的一位：点了 {n} 下',
  'serial.digits.round': '第 {n} 轮',

  'serial.status.collecting.tap': '已读 {n} 位，暂未发现重复。序列号通常为 5–6 位；要看到两遍大约需要 12 位。',
  'serial.status.start': '灯每闪一下就点一下。',
  'serial.status.collecting.text': '继续输入：序列号至少要出现两遍。',
  'serial.status.likely': '看起来是 {n} 位序列号。还需约 {k} 位才能确定。',
  'serial.status.confirmed.tap': '完成，可以停了',
  'serial.status.confirmed.text': '找到了',
  'serial.status.mismatch.tap': '两轮对不上，再点一轮',
  'serial.status.mismatch.text': '各轮对不上。检查是不是少了或多了某一位。',
  'serial.status.tooMany': '一位里闪了超过 9 下：请撤销或重新开始',

  'serial.text.label': '数字',
  'serial.text.hint': '按你记下的样子输入或粘贴数字，至少两轮。空格和短横线都没关系；如果你把一轮写成一组（31125 31125），页面就能知道序列号从哪里开始。',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': '已忽略：{chars}。序列号只有 1 到 9 这些数字，没有 0，也没有字母。',
  'serial.text.count': '已读取 {n} 位',

  'serial.result.title': '你的序列号',
  'serial.result.copy': '复制',
  'serial.result.copied': '已复制序列号',
  'serial.result.lookup': '到 Lux-RC 查询',
  'serial.result.candidates': '不知道序列号从哪一位开始：有 {n} 种可能',
  'serial.result.candidatesHint': '手电重复序列号时不会标出起点。到 Lux-RC 逐个试：只有正确的那个才会显示你的手电。',
  'serial.result.candidate': '到 Lux-RC 查询 {serial}',

  'serial.stop.title': '结果',
  'serial.stop.notCertain': '还不确定',
  'serial.stop.likelyHint': '数字每 {n} 位重复一次，但序列号还没有完整出现两遍。不知道从哪里开始：请在 Lux-RC 上逐个试试。',
  'serial.stop.raw': '你点出的数字',
  'serial.stop.rawNote': '如果你是从序列号开头开始点的，这就是正确的。如果 Lux-RC 没有显示这盏灯，请再多点一轮。',
  'serial.stop.inconsistent': '点击记录前后不一致，找不到重复的序列号。请按“重新开始”，再慢一点、均匀地点。',
  'serial.stop.notEnough': '数字还不够。',
};

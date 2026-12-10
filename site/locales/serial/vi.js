// Strings of the serial reader page (serial/index.html). Flat dotted keys, so t() in the browser finds them: src/ui/serial.js adds
// this file for the page language with addStrings(). The static HTML is generated from it by scripts/build-serial.mjs (npm run serial);
// test/serial.test.js fails when a page is stale. Kept apart from locales/en.js on purpose (see locales/guide/en.js).
// The translations sit beside this file as locales/serial/<code>.js; until a translator replaces one it is a copy of this file.
export default {
  // Page head (search results and link previews).
  'serial.metaTitle': 'Kiểm tra serial đèn Lux-RC: đọc số serial từ nhịp nháy',
  'serial.metaDescription': 'Đọc số serial của đèn Lux-RC từ các nhịp nháy: bấm theo từng lần đèn nháy hoặc gõ các số bạn đã ghi, rồi tra serial trên Lux-RC.',
  'serial.ogDescription': 'Đếm nhịp nháy của đèn Lux-RC để biết số serial, rồi tra trên Lux-RC. Miễn phí, chạy ngay trong trình duyệt, không lưu hay gửi gì đi.',

  'serial.h1': 'Đọc số serial của đèn Lux-RC',
  'serial.lead': 'Đèn Lux-RC có thể báo số serial bằng nhịp nháy. Trang này đếm giúp bạn: bấm theo từng lần nháy, hoặc gõ các số bạn đã ghi lại. Không lưu hay gửi gì đi.',
  'serial.how.title': 'Đèn báo serial thế nào',
  'serial.enter.title': 'Nhập các số',
  'serial.how.1': 'Nhập mã PIN để đèn vào chế độ nạp, rồi đừng nạp gì cả.',
  'serial.how.2': 'Đèn nháy serial từng số một: mỗi số là 1 đến 9 lần nháy nhanh, giữa các số có một quãng nghỉ. Không có số 0.',
  'serial.how.3': 'Serial được lặp lại liên tục nên bạn vào lúc nào cũng được. Độ dài serial khác nhau (31125, 173124, 221136).',
  'serial.howtoName': 'Cách đọc số serial của đèn Lux-RC',
  'serial.noscript': 'Trang này cần JavaScript để đếm nhịp nháy.',
  'serial.footer.disclaimer': 'Dự án của người hâm mộ, không liên kết với Lux-RC. Phần tra cứu chỉ là link tới website Lux-RC, bạn tự mở. Tự chịu rủi ro khi dùng.',
  'serial.footer.back': 'Mở chương trình nạp',

  'serial.tabs.label': 'Bạn muốn nhập các số theo cách nào?',
  'serial.tab.read': 'Đọc từ đèn',
  'serial.tab.type': 'Gõ số đã ghi',

  'serial.read.intro': 'Trang hướng dẫn bạn nhập PIN, rồi bạn bấm mỗi khi đèn nháy. Khi thấy serial lặp đủ hai vòng, trang sẽ báo.',
  'serial.read.start': 'Bắt đầu',

  // Program screen in serial mode (steps 1 to 3 are the programmer\'s own).
  'serial.step.read': 'Đọc',
  'serial.ready.title': 'Chuẩn bị đọc serial',
  'serial.ready.away': 'Để đèn xa màn hình: lần này không cần ô nháy trên màn hình.',
  'serial.ready.dark': 'Phòng hơi tối là được: bạn chỉ cần thấy đèn nháy.',
  'serial.ready.wait': 'Sau khi nhập PIN, đèn sẽ nháy các số. Đợi đèn nháy rồi bấm theo từng lần nháy.',

  'serial.tap.title': 'Bấm theo nhịp nháy',
  'serial.tap.hint': 'Đèn nháy cái nào bấm cái đó, bắt đầu lúc nào cũng được. Serial thường có 5 hoặc 6 số: bấm được khoảng một vòng là có thể bấm Dừng để xem kết quả.',
  'serial.tap.area': 'Bấm mỗi khi đèn nháy',
  'serial.tap.areaKeys': 'Bấm vào đây hoặc nhấn Space',
  'serial.tap.undo': 'Hoàn tác lần bấm',
  'serial.tap.deleteDigit': 'Xoá số cuối',
  'serial.tap.startOver': 'Làm lại',
  'serial.tap.stop': 'Dừng, xem kết quả',
  'serial.tap.resume': 'Bấm tiếp',
  'serial.tap.back': 'Quay lại',
  'serial.digits.label': 'Các số đã đọc',
  'serial.digits.none': 'Chưa có số nào',
  'serial.digits.pending': 'Số đang đọc: {n} lần bấm',
  'serial.digits.round': 'Vòng {n}',

  'serial.status.collecting.tap': 'Đã đọc {n} số, chưa thấy lặp. Serial thường có 5–6 số; muốn thấy lặp hai lần thì cần khoảng 12 số.',
  'serial.status.start': 'Bấm mỗi khi đèn nháy.',
  'serial.status.collecting.text': 'Gõ tiếp: serial phải xuất hiện ít nhất hai lần.',
  'serial.status.likely': 'Có vẻ serial có {n} số. Bấm thêm khoảng {k} số nữa để chắc chắn.',
  'serial.status.confirmed.tap': 'Xong, bạn có thể dừng',
  'serial.status.confirmed.text': 'Tìm thấy rồi',
  'serial.status.mismatch.tap': 'Hai vòng không khớp, bấm thêm một vòng',
  'serial.status.mismatch.text': 'Các vòng không khớp. Kiểm tra xem có thiếu hay thừa số nào không.',
  'serial.status.tooMany': 'Một số mà nháy hơn 9 lần: hoàn tác hoặc làm lại',

  'serial.text.label': 'Các số',
  'serial.text.hint': 'Gõ hoặc dán các số như bạn đã ghi, ít nhất hai vòng. Có dấu cách hay gạch ngang cũng được; nếu bạn ghi mỗi vòng thành một cụm (31125 31125), trang sẽ biết serial bắt đầu từ đâu.',
  'serial.text.placeholder': '31125 31125',
  'serial.text.invalid': 'Đã bỏ qua: {chars}. Serial chỉ có các số từ 1 đến 9, không có số 0 và không có chữ.',
  'serial.text.count': 'Đã đọc {n} số',

  'serial.result.title': 'Serial của bạn',
  'serial.result.copy': 'Chép',
  'serial.result.copied': 'Đã chép serial',
  'serial.result.lookup': 'Tra trên Lux-RC',
  'serial.result.candidates': 'Chưa biết serial bắt đầu từ đâu: có {n} khả năng',
  'serial.result.candidatesHint': 'Đèn lặp serial mà không đánh dấu chỗ bắt đầu. Thử từng cái trên Lux-RC: chỉ cái đúng mới ra đèn của bạn.',
  'serial.result.candidate': 'Tra {serial} trên Lux-RC',

  'serial.stop.title': 'Kết quả',
  'serial.stop.notCertain': 'Chưa chắc chắn',
  'serial.stop.likelyHint': 'Dãy số lặp lại sau mỗi {n} số, nhưng chưa thấy serial đủ hai lần nên chưa biết nó bắt đầu từ đâu. Thử từng số trên Lux-RC.',
  'serial.stop.raw': 'Các chữ số bạn đã bấm',
  'serial.stop.rawNote': 'Kết quả đúng nếu bạn bắt đầu bấm từ số đầu của serial. Nếu Lux-RC không ra đèn của bạn, bấm thêm một vòng nữa.',
  'serial.stop.inconsistent': 'Các lần bấm có vẻ không khớp nhau: không thấy serial nào lặp lại. Bấm Làm lại rồi bấm chậm, đều tay.',
  'serial.stop.notEnough': 'Chưa đủ chữ số.',
};

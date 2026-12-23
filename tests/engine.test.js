/* test.js · Unit test cho analyze(). Chạy: npm test  (cần Node 18+, không cần cài gói nào) */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const E = require('../engine')({ model: false });   // các test bên dưới kiểm tra riêng phần từ điển + luật
const M = require('../engine')();                    // bản có mô hình dự phòng (public/model.json)
const U = E.UNKNOWN;

// [câu, nhãn mong đợi]
const CASES = [
  // Tích cực cơ bản
  ['Bài giảng này hay quá', 'Tích cực'],
  ['Môn học tuyệt vời', 'Tích cực'],
  ['Cảm ơn thầy, rất hữu ích 👍', 'Tích cực'],
  ['Thư viện đẹp quá trời 😍', 'Tích cực'],
  ['Cô giảng chuẩn quá, đồng tình 100% 👏', 'Tích cực'],
  ['Học mãi không chán', 'Tích cực'],
  // Tiêu cực cơ bản
  ['Dở tệ, thất vọng', 'Tiêu cực'],
  ['Môn này nhảm nhí vl', 'Tiêu cực'],
  ['Học xong cạn lời, giảng viên vô trách nhiệm', 'Tiêu cực'],
  ['Trung tâm lừa đảo, đừng đăng ký 😡', 'Tiêu cực'],
  ['Slide rác 🤮', 'Tiêu cực'],
  ['Tiết học phí thời gian, nhạt', 'Tiêu cực'],
  // Phủ định
  ['Không tệ', 'Tích cực'],
  ['Không hay', 'Tiêu cực'],
  ['Ko đẹp chút nào', 'Tiêu cực'],
  ['Chẳng thích', 'Tiêu cực'],
  // Nhấn mạnh / giảm nhẹ
  ['Hay lắm', 'Tích cực'],
  ['Rất tệ', 'Tiêu cực'],
  // Chuyển ý "nhưng": vế sau quan trọng hơn
  ['Phòng học đẹp nhưng giảng dạy dở tệ', 'Tiêu cực'],
  ['Ban đầu hơi chán nhưng càng học càng hay', 'Tích cực'],
  // Không dấu
  ['qua te, that vong', 'Tiêu cực'],
  ['tuyet voi, cam on thay', 'Tích cực'],
  // Teencode, kéo dài chữ, hashtag, @tag, link
  ['Hayyyyyy quáaaaa', 'Tích cực'],
  ['@thay.nam phòng máy tệ quá https://example.com/abc', 'Tiêu cực'],
  ['#hay lắm', 'Tích cực'],
  // Cơ sở vật chất
  ['Phòng học nóng quá, rất khó chịu', 'Tiêu cực'],
  // Câu hỏi không bày tỏ cảm xúc
  ['Lớp này học ở phòng nào vậy mọi người?', 'Trung tính'],
  ['Mai mấy giờ bắt đầu thi vậy thầy?', 'Trung tính'],
  ['Cho mình hỏi giáo trình môn này tên gì vậy ạ?', 'Trung tính'],
  // Không đủ thông tin (không đoán bừa)
  ['Phản hồi đầu tiên nè', U],
  ['Mình ở Đà Nẵng', U],
  ['', U],
  ['....', U],
  ['12345', U],
];

for (const [text, want] of CASES) {
  test(`"${text}" -> ${want}`, () => assert.strictEqual(E.analyze(text).label, want));
}

test('điểm luôn nằm trong [-1, 1]', () => {
  for (const t of ['tệ '.repeat(200), 'tuyệt vời '.repeat(200) + '!!!!!!!', 'x'.repeat(5000)]) {
    const s = E.analyze(t).score;
    assert.ok(s >= -1 && s <= 1 && Number.isFinite(s), `score=${s}`);
  }
});

test('độ tin cậy nằm trong [0, 1] và "chưa đủ thông tin" có độ tin cậy 0', () => {
  for (const [t] of CASES) {
    const r = E.analyze(t);
    assert.ok(r.confidence >= 0 && r.confidence <= 1, t);
    if (r.unknown) assert.strictEqual(r.confidence, 0, t);
  }
});

test('mạnh hơn thì tin cậy cao hơn', () => {
  assert.ok(E.analyze('tuyệt vời quá, đỉnh cao').confidence > E.analyze('ổn').confidence);
});

test('khen và chê triệt tiêu: Trung tính, tin cậy thấp, có lý do', () => {
  const r = E.analyze('đẹp nhưng tệ');
  if (r.label === 'Trung tính') { assert.strictEqual(r.level, 'Thấp'); assert.ok(r.reason); }
});

test('HTML trong bình luận không làm hỏng việc chấm điểm', () => {
  assert.strictEqual(E.analyze('<script>alert(1)</script> tệ quá').label, 'Tiêu cực');
});

test('dấu "!" tăng nhẹ độ mạnh, không đổi nhãn', () => {
  const a = E.analyze('hay'), b = E.analyze('hay!!!');
  assert.strictEqual(a.label, b.label);
  assert.ok(b.score >= a.score);
});

test('dạy từ mới có hiệu lực', () => {
  assert.strictEqual(E.analyze('xyzzy tuyệt').label, 'Tích cực');
  E.setWord('khoai lang', { t: 's', v: -3 }, true);
  assert.strictEqual(E.analyze('khoai lang').label, 'Tiêu cực');
});

test('khía cạnh: tách theo vế câu', () => {
  const a = E.aspects('Giảng viên hay nhưng phòng máy dở');
  assert.ok(Object.keys(a).length >= 1);
  for (const k in a) assert.ok(a[k] >= -1 && a[k] <= 1);
});

/* ---- Mỉa mai, "hay" = "hoặc", "tưởng ... ai ngờ" (luật nhận diện bằng quy tắc) ---- */
test('mỉa mai: "Hay thật đấy, đợi cả tháng mới có điểm, quá nhanh luôn" -> Tiêu cực, có cờ sarcasm, tin cậy không "Cao"', () => {
  const r = E.analyze('Hay thật đấy, đợi cả tháng mới có điểm, quá nhanh luôn');
  assert.strictEqual(r.label, 'Tiêu cực');
  assert.strictEqual(r.sarcasm, true);
  assert.notStrictEqual(r.level, 'Cao');
});
test('"hay" nghĩa là "hoặc": "Môn này học trực tiếp hay trên mạng vậy?" -> Trung tính', () =>
  assert.strictEqual(E.analyze('Môn này học trực tiếp hay học trên mạng vậy mọi người?').label, 'Trung tính'));
test('"Cứ tưởng môn này hay, ai ngờ giáo trình như đồ bỏ đi" -> Tiêu cực', () =>
  assert.strictEqual(E.analyze('Cứ tưởng môn này hay, ai ngờ giáo trình như đồ bỏ đi').label, 'Tiêu cực'));
test('mỉa mai: các câu mới viết thêm (không dùng để chỉnh luật)', () => {
  for (const t of ['Phòng đào tạo tốt thật, chờ ba tuần mới có phản hồi', 'Trường chuyên nghiệp ghê, nhắn tin mãi mới thấy trả lời',
    'Cổng đăng ký mượt thật đấy, lỗi liên tục luôn', 'Nhanh thật, chờ cả buổi sáng mới có lịch thi'])
    assert.strictEqual(E.analyze(t).label, 'Tiêu cực', t);
});
test('không nhận nhầm mỉa mai: khen thật, phủ định, "hay" khen trong câu hỏi', () => {
  assert.strictEqual(E.analyze('Thầy trả bài nhanh thật, chấm cẩn thận').label, 'Tích cực');
  assert.strictEqual(E.analyze('Chờ hơi lâu nhưng buổi học rất hay, đáng đợi').label, 'Tích cực');
  assert.strictEqual(E.analyze('Học mãi không chán').sarcasm, false);
  assert.strictEqual(E.analyze('Không tốt chút nào, chờ cả tuần mới có điểm').label, 'Tiêu cực');
  assert.strictEqual(E.analyze('Tưởng dở, hóa ra môn học hay thật').label, 'Tích cực');
});
// Giới hạn đã biết: luật chỉ nhận ra mỉa mai khi có tình huống chờ đợi/không phản hồi/lỗi kéo dài.
test('MỈA MAI không có tình huống nhận diện được: "Đúng là đẳng cấp, tôi xin chịu" (chưa hỗ trợ)', { todo: 'cần ngữ cảnh/mô hình ngôn ngữ' },
  () => assert.strictEqual(E.analyze('Đúng là đẳng cấp, tôi xin chịu').label, 'Tiêu cực'));
test('"Giỏi quá nhỉ, đợi hơn hai tiếng mới được vào phòng thi" -> Tiêu cực',
  () => assert.strictEqual(E.analyze('Giỏi quá nhỉ, đợi hơn hai tiếng mới được vào phòng thi').label, 'Tiêu cực'));

/* ---- Mô hình dự phòng (Naive Bayes) ---- */
test('mô hình: câu không có từ cảm xúc được phân loại khi đủ chắc, có đánh dấu viaModel', () => {
  const r = M.analyze('Máy trong phòng lab như đồ bỏ đi');
  if (r.viaModel) { assert.ok(r.confidence <= 0.65); assert.ok(r.reason.includes('mô hình')); }
});
test('mô hình không ghi đè kết quả của từ điển', () => {
  for (const [t, want] of CASES) {
    if (want === 'Trung tính' || want === U) continue;   // các ca này dựa vào luật câu hỏi hoặc không có tín hiệu
    const r = M.analyze(t);
    assert.strictEqual(r.label, want, t);
    assert.strictEqual(r.viaModel, false, t);
  }
});
test('mô hình huấn luyện được từ dữ liệu nhỏ và dự đoán đúng hướng', () => {
  const m = require('../engine')({ model: false });
  const data = [];
  for (let i = 0; i < 6; i++) { data.push({ text: 'trả điểm chậm lắm', gold: 'Tiêu cực' }, { text: 'trả điểm đúng hẹn', gold: 'Tích cực' }, { text: 'lớp ở đâu vậy', gold: 'Trung tính' }); }
  m.setModel(m.nbTrain(data, 2, 1));
  assert.strictEqual(m.analyze('trả điểm chậm').label, 'Tiêu cực');
});
test('mô hình hỏng hoặc thiếu thì bỏ qua, không làm sập', () => {
  const m = require('../engine')({ model: false });
  m.setModel(null); m.setModel({});
  assert.strictEqual(m.analyze('Phản hồi đầu tiên nè').label, U);
});

test('từ ghép trung tính không bị tính cảm xúc/phủ định của âm tiết đầu', () => {
  for (const t of ['Chất lượng', 'Mình vừa tốt nghiệp', 'Yêu cầu hỗ trợ', 'Vui lòng liên hệ', 'Cuốn sách mới'])
    assert.notStrictEqual(E.analyze(t).label, 'Tích cực', t);
  assert.strictEqual(E.analyze('Không gian thư viện rất đẹp').label, 'Tích cực');        // "không gian" không phải phủ định
  assert.strictEqual(E.analyze('Phòng học không chỉ đẹp mà còn rộng rãi').label, 'Tích cực');       // "không chỉ" không đảo nghĩa "đẹp"
  assert.strictEqual(E.analyze('Chất lượng kém quá').label, 'Tiêu cực');             // vẫn bắt được lời chê đi kèm
  assert.strictEqual(E.analyze('Không đẹp').label, 'Tiêu cực');                      // phủ định thật vẫn hoạt động
});
test('segment() tách từ ghép và nối bằng gạch dưới', () => {
  assert.deepStrictEqual([...E.segment('Lớp này chất lượng tuyệt vời!')], ['lớp', 'này', 'chất_lượng', 'tuyệt_vời']);
});
test('từ điển phản hồi sinh viên', () => {
  const e = require('../engine')();
  for (const t of ['giảng viên nhiệt tình', 'bài giảng dễ hiểu']) assert.strictEqual(e.analyze(t).label, 'Tích cực', t);
  for (const t of ['bài giảng lan man', 'phòng máy xuống cấp']) assert.strictEqual(e.analyze(t).label, 'Tiêu cực', t);
});

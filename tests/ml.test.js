'use strict';
const test = require('node:test'), assert = require('node:assert');
const ml = require('../ml'), en = require('../engine')();

test('teencode được chuẩn hóa trước khi đưa vào mô hình', () => {
  assert.strictEqual(ml.normalize('gv dạy ko hay quááá'), 'giảng viên dạy không hay quá');
});
test('phủ định viết tắt không bị đoán thành tích cực', () => {
  assert.strictEqual(ml.predict('thầy dạy ko tốt').label, 'Tiêu cực');
});
test('khen rõ ràng -> Tích cực, độ tin cậy trong [0, 1]', () => {
  const r = ml.predict('giảng viên nhiệt tình, dạy rất dễ hiểu');
  assert.strictEqual(r.label, 'Tích cực');
  assert.ok(r.confidence > 0 && r.confidence <= 1);
});
test('nhận đủ hai khía cạnh trong một câu', () => {
  const a = en.aspects('Giảng viên nhiệt tình nhưng phòng học nóng bức', t => ml.classify(en.analyze(t), t));
  assert.ok('Giảng viên' in a && 'Cơ sở vật chất' in a);
});

test('câu hỏi không có từ cảm xúc giữ nhãn Trung tính', () => {
  const t = 'Cho em hỏi lịch thi cuối kỳ khi nào có ạ?';
  assert.strictEqual(ml.classify(en.analyze(t), t).label, 'Trung tính');
});

test('chuẩn hóa kiểu đặt dấu và phủ định từ chê', () => {
  const m = require('../ml');
  assert.equal(m.normalize('hoà thuỷ quý'), 'hòa thủy quý');
  assert.notEqual(m.predict('môn này không khó').label, 'Tiêu cực');
  assert.equal(m.predict('thầy dạy không hay').label, 'Tiêu cực');
});

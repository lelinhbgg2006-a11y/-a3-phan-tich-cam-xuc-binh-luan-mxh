/* Đánh giá cảm xúc theo khía cạnh của bộ luật trên bộ nhỏ do AI soạn (ai/test_khia_canh.csv). */
'use strict';
const fs = require('fs'), { parseCsv } = require('../csvread'), en = require('../engine')();
let tp = 0, fp = 0, fn = 0, ok = 0; const bad = [];
const rows = parseCsv(fs.readFileSync(__dirname + '/' + (process.argv[2] || 'test_khia_canh.csv'), 'utf8').replace(/^\uFEFF/, '')).slice(1);
for (const [text, json] of rows) {
  const gold = JSON.parse(json), pred = en.aspects(text); let wrong = false;
  for (const k in gold) { if (k in pred) { tp++; if (Math.sign(pred[k]) === gold[k]) ok++; else wrong = true; } else { fn++; wrong = true; } }
  for (const k in pred) if (!(k in gold)) { fp++; wrong = true; }
  if (wrong) bad.push(text);
}
const p = tp / (tp + fp), r = tp / (tp + fn);
console.log(`Số câu ${rows.length} | nhận diện khía cạnh: P ${p.toFixed(3)} R ${r.toFixed(3)} F1 ${(2 * p * r / (p + r)).toFixed(3)} | cảm xúc đúng trên khía cạnh tìm được: ${ok}/${tp}`);
console.log('Câu chưa đúng:', bad.join(' / '));

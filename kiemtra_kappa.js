// Kiểm tra 2 file gán nhãn và tính Cohen kappa. Chạy trong thư mục proj:  node kiemtra_kappa.js
const fs = require('fs');
const FILES = ['ai/gan_nhan_nguoi1.csv', 'ai/gan_nhan_nguoi2.csv'];
const OK = ['Tích cực', 'Trung tính', 'Tiêu cực'];

function parseCSV(text) {            // đọc CSV có ngoặc kép
  const rows = []; let row = [], cur = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim() !== ''));
}

const data = [];
for (const f of FILES) {
  if (!fs.existsSync(f)) { console.log('Không thấy file', f, '(hãy chạy trong thư mục proj)'); process.exit(1); }
  const rows = parseCSV(fs.readFileSync(f, 'utf8'));
  if (rows[0].join(',') !== 'binh_luan,nhan') console.log(`⚠ ${f}: dòng đầu phải là binh_luan,nhan, đang là: ${rows[0].join(',')}`);
  const body = rows.slice(1), cnt = {}, bad = [];
  body.forEach((r, i) => { const l = (r[1] ?? '').trim(); cnt[l || '(trống)'] = (cnt[l || '(trống)'] || 0) + 1; if (!OK.includes(l)) bad.push(i + 2); });
  console.log(`${f}: ${body.length} câu`, cnt);
  if (bad.length) console.log(`  ⚠ ${bad.length} dòng nhãn trống/sai chính tả, ví dụ dòng: ${bad.slice(0, 15).join(', ')}`);
  data.push({ body, bad });
}
const [a, b] = data;
if (a.body.length !== b.body.length) { console.log('⚠ Hai file khác số câu, không tính kappa.'); process.exit(1); }
const lech = a.body.filter((r, i) => r[0] !== b.body[i][0]).length;
if (lech) {
  console.log(`⚠ ${lech} dòng có câu khác nhau giữa 2 file (đã sửa câu, xóa dòng hoặc dán lệch hàng?). 3 dòng đầu tiên:`);
  let k = 0; a.body.forEach((r, i) => { if (k < 3 && r[0] !== b.body[i][0]) { k++; console.log(`  dòng ${i + 2}\n   người 1: ${r[0].slice(0, 70)}\n   người 2: ${b.body[i][0].slice(0, 70)}`); } });
}
if (a.bad.length || b.bad.length) {
  console.log(`\n=== TÓM TẮT: file người 1 có ${a.bad.length} dòng lỗi nhãn, file người 2 có ${b.bad.length} dòng lỗi nhãn, ${lech} dòng lệch câu ===`);
  console.log('Sửa hết dòng lỗi rồi chạy lại để tính kappa.'); process.exit(1);
}

const n = a.body.length; let agree = 0; const pa = {}, pb = {}; const diff = [];
a.body.forEach((r, i) => { const x = r[1].trim(), y = b.body[i][1].trim();
  if (x === y) agree++; else diff.push([i + 2, r[0], x, y]);
  pa[x] = (pa[x] || 0) + 1; pb[y] = (pb[y] || 0) + 1; });
const po = agree / n; let pe = 0; for (const l of OK) pe += ((pa[l] || 0) / n) * ((pb[l] || 0) / n);
const kappa = pe === 1 ? 1 : (po - pe) / (1 - pe);
console.log(`\nĐồng thuận thô = ${po.toFixed(3)} (${agree}/${n}) | Cohen kappa = ${kappa.toFixed(3)}`);
console.log(`Số câu lệch: ${diff.length}`);
fs.writeFileSync('cau_lech.csv', '\uFEFFdong,binh_luan,nhan_nguoi1,nhan_nguoi2\n' + diff.map(d => `${d[0]},"${d[1].replace(/"/g, '""')}",${d[2]},${d[3]}`).join('\n'));
console.log('Đã ghi các câu lệch vào cau_lech.csv để cả nhóm họp chốt.');

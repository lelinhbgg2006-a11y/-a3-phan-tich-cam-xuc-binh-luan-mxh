/* xlsx-read.js · Đọc trang tính đầu tiên của tệp .xlsx thành mảng dòng, không dùng thư viện. Do AI (Claude) viết. */
'use strict';
async function readXlsx(buf) {
  const b = new Uint8Array(buf), v = new DataView(buf), td = new TextDecoder(), files = {};
  let e = b.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Tệp không phải .xlsx hợp lệ.');
  for (let i = 0, p = v.getUint32(e + 16, true); i < v.getUint16(e + 10, true); i++) {
    const n = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true);
    files[td.decode(b.subarray(p + 46, p + 46 + n))] = { method: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), at };
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const read = async name => {
    const f = files[name]; if (!f) return '';
    const s = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), raw = b.subarray(s, s + f.size);
    if (!f.method) return td.decode(raw);
    return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
  const unesc = s => s.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (m, c) => c[0] === '#'
    ? String.fromCodePoint(c[1] === 'x' ? parseInt(c.slice(2), 16) : +c.slice(1)) : { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[c]);
  const text = x => unesc([...x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m => m[1]).join(''));
  const shared = [...(await read('xl/sharedStrings.xml')).matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => text(m[1]));
  // trang đầu theo thứ tự trong workbook
  const rid = ((await read('xl/workbook.xml')).match(/<sheet\s[^>]*r:id="([^"]+)"/) || [])[1];
  const rel = [...(await read('xl/_rels/workbook.xml.rels')).matchAll(/<Relationship\s[^>]*>/g)].map(m => m[0]).find(r => r.includes(`Id="${rid}"`));
  const target = rel ? rel.match(/Target="([^"]+)"/)[1].replace(/^\/?(xl\/)?/, '') : 'worksheets/sheet1.xml';
  const rows = [];
  for (const [, row] of (await read('xl/' + target)).matchAll(/<row\b[^>]*?(?<!\/)>([\s\S]*?)<\/row>/g)) {
    const r = [];
    for (const [, attr, body = ''] of row.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const col = [...((attr.match(/r="([A-Z]+)/) || [])[1] || '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
      const type = (attr.match(/t="(\w+)"/) || [])[1], val = (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1] || '';
      r[col < 0 ? r.length : col] = type === 's' ? shared[+val] : type === 'inlineStr' ? text(body) : unesc(val);
    }
    const full = Array.from(r, x => x ?? '');
    if (full.some(x => x.trim())) rows.push(full);
  }
  return rows;
}
/* Ô ngày của Excel là số thứ tự ngày; chữ dạng dd/mm/yyyy cũng đổi sang yyyy-mm-dd. */
function toDay(s) {
  s = String(s ?? '').trim();
  if (/^\d{5}(\.\d+)?$/.test(s)) return new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5).toISOString().slice(0, 10);
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : s;
}
if (typeof module !== 'undefined') module.exports = { readXlsx, toDay };

'use strict';
const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let ROLE = 'viewer';
const api = async (u, o) => { const r = await fetch(u, o && { method: o.m, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o.b) }); if (r.status === 401) location.href = 'login.html'; const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; };
const qs = () => new URLSearchParams(Object.fromEntries(['q', 'product', 'branch', 'from', 'to', 'label', 'group'].map(k => [k, $(k).value]).filter(x => x[1]))).toString();
function parseCSV(t) { const rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) { const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some(x => x)) rows.push(r); r = []; }
    else c += ch; }
  r.push(c); if (r.some(x => x)) rows.push(r); return rows; }
const bar = (g, k, col) => `<td><div style="background:${col};height:8px;border-radius:99px;width:${g.n ? 90 * g[k] / g.n : 0}px;display:inline-block"></div> ${g[k]}</td>`;
function line(trend) {
  if (!trend.length) return 'Chưa có dữ liệu.';
  const W = 700, H = 160, mx = Math.max(1, ...trend.map(d => Math.max(d.pos, d.neu, d.neg))), x = i => 30 + i * (W - 40) / Math.max(1, trend.length - 1);
  const pl = (k, c) => `<polyline fill="none" stroke="${c}" stroke-width="2" points="${trend.map((d, i) => `${x(i)},${H - 20 - d[k] / mx * (H - 40)}`).join(' ')}"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%">${pl('pos', '#12a150')}${pl('neu', '#e0952b')}${pl('neg', '#e5484d')}<text x="30" y="${H - 4}" font-size="10" fill="currentColor">${esc(trend[0].day)}</text><text x="${W - 10}" y="${H - 4}" font-size="10" text-anchor="end" fill="currentColor">${esc(trend.at(-1).day)}</text><text x="2" y="14" font-size="10" fill="currentColor">${mx}</text></svg>
  <small><span style="color:#12a150">● Tích cực</span> <span style="color:#e0952b">● Trung tính</span> <span style="color:#e5484d">● Tiêu cực</span></small>`;
}
async function load() {
  const r = await api('/api/report?' + qs());
  $('tot').textContent = `(${r.total} bình luận)`;
  const sum = k => (k === 'unk' ? r.unk : r.trend.reduce((a, g) => a + g[k], 0)), pc = k => r.total ? Math.round(100 * sum(k) / r.total) + '%' : '0%';
  $('kpis').innerHTML = [['Tổng bình luận', r.total, 'var(--acc)'], ['Tích cực', pc('pos'), 'var(--pos)'], ['Trung tính', pc('neu'), 'var(--neu)'], ['Tiêu cực', pc('neg'), 'var(--neg)'], ['Chưa đủ thông tin', pc('unk'), 'var(--mute)']]
    .map(([t, v, c]) => `<div class="kpi"><b style="color:${c}">${v}</b><span>${t}</span></div>`).join('');
  $('grp').innerHTML = '<table><tr><th>Nhóm</th><th>Tích cực</th><th>Trung tính</th><th>Tiêu cực</th><th>Chưa đủ TT</th><th>Tổng</th></tr>' +
    r.groups.map(g => `<tr><td>${esc(g.key)}</td>${bar(g, 'pos', '#12a150')}${bar(g, 'neu', '#e0952b')}${bar(g, 'neg', '#e5484d')}<td>${g.unk}</td><td>${g.n}</td></tr>`).join('') + '</table>';
  $('trend').innerHTML = line(r.trend);
  for (const [k, col] of [['pos', '#12a150'], ['neu', '#e0952b'], ['neg', '#e5484d']]) {
    const w = r.words[k], mx = w.length ? w[0][1] : 1;
    $('c-' + k).innerHTML = w.map(([t, c]) => `<span style="font-size:${12 + 20 * c / mx}px;color:${col}">${esc(t.replace(/_/g, ' '))}</span>`).join('') || '—';
  }
  $('xls').href = '/api/report.xls?' + qs();
  const cs = await api('/api/comments?' + qs()), canEdit = ROLE !== 'viewer';
  $('tb').innerHTML = '<tr><th>Bình luận</th><th>Học phần</th><th>Khoa</th><th>Ngày</th><th>Hệ thống</th><th>Tin cậy</th><th>Nhãn tay</th></tr>' + cs.map(c => `<tr><td>${esc(c.text)}</td><td>${esc(c.product)}</td><td>${esc(c.branch)}</td><td>${esc(c.day)}</td><td>${esc(c.label)}</td><td>${Math.round((c.conf || 0) * 100)}%</td><td>${canEdit ?
    `<select data-id="${c.id}"><option value="">—</option>${['Tích cực', 'Trung tính', 'Tiêu cực'].map(l => `<option${c.manual === l ? ' selected' : ''}>${l}</option>`).join('')}</select>` : esc(c.manual || '')}</td></tr>`).join('');
}
async function users() {
  const us = await api('/api/users');
  $('ut').innerHTML = '<tr><th>Tên đăng nhập</th><th>Vai trò</th></tr>' + us.map((u, i) => `<tr><td>${esc(u.username)}</td><td>${i === 0 && u.role === 'admin' || u.role === 'admin' && u.username === 'admin' ? 'Quản trị viên' :
    `<select data-uid="${u.id}">${[['admin', 'Quản trị viên'], ['analyst', 'Nhà phân tích'], ['viewer', 'Người xem']].map(([v, t]) => `<option value="${v}"${u.role === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`}</td></tr>`).join('');
}
document.addEventListener('change', async e => {
  try {
    if (e.target.dataset.id) await api(`/api/comments/${e.target.dataset.id}/label`, { m: 'POST', b: { label: e.target.value } }), load();
    if (e.target.dataset.uid) await api(`/api/users/${e.target.dataset.uid}/role`, { m: 'POST', b: { role: e.target.value } });
  } catch (x) { alert(x.message); }
});
$('go').onclick = load; $('pdf').onclick = () => print();
async function send(rows) {
  try { const r = await api('/api/comments/import', { m: 'POST', b: { rows, model: $('model').value } }); $('impmsg').textContent = `Đã nhập ${r.imported} bình luận.`; load(); return true; }
  catch (x) { $('impmsg').textContent = x.message; return false; }
}
$('file').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const t = /\.xlsx$/i.test(f.name) ? await readXlsx(await f.arrayBuffer()) : parseCSV(await f.text());
    if (t.length < 2) throw new Error('Tệp không có dòng dữ liệu.');
    const h = t.shift().map(x => x.replace(/^\uFEFF/, '').trim().toLowerCase()), ix = n => h.indexOf(n);
    if (ix('binh_luan') < 0) throw new Error('Thiếu cột binh_luan ở dòng tiêu đề.');
    if (t.length > 5000) throw new Error('Tối đa 5.000 dòng mỗi lần nhập.');
    await send(t.map(r => ({ text: r[ix('binh_luan')], product: r[ix('hoc_phan') >= 0 ? ix('hoc_phan') : ix('san_pham')], branch: r[ix('khoa') >= 0 ? ix('khoa') : ix('chi_nhanh')], day: toDay(r[ix('ngay')]), label: r[ix('nhan')] })));
  } catch (x) { $('impmsg').textContent = x.message; }
  e.target.value = '';
};
$('m-add').onclick = async () => {
  if (!$('m-text').value.trim()) return void ($('impmsg').textContent = 'Hãy nhập nội dung bình luận.');
  if (await send([{ text: $('m-text').value, product: $('m-product').value, branch: $('m-branch').value, day: $('m-day').value, label: $('m-label').value }])) $('m-text').value = '';
};
(async () => {
  const me = await api('/api/role'); ROLE = me.role;
  $('me').textContent = `${me.username} · ${{ admin: 'Quản trị viên', analyst: 'Nhà phân tích', viewer: 'Người xem' }[ROLE]}`;
  $('imp').hidden = ROLE === 'viewer'; $('usr').hidden = ROLE !== 'admin';
  if (ROLE === 'admin') users();
  load();
})();

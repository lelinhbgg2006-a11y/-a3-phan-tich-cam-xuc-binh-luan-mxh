/* qlbl.js · Bổ sung theo đề: 3 vai trò, quản lý dữ liệu (sản phẩm/chi nhánh/ngày, tìm kiếm, gán nhãn tay), báo cáo, xuất Excel */
'use strict';
const STOP = new Set('quá rất lắm thì là và của cho với mình này nhưng những các một có được không cũng đã sẽ rồi thôi nha nhé luôn lại vì nên mà'.split(' '));
const ml = require('./ml');
const COMPOUND = new Set(require('./public/tu_ghep.json'));
// Tách từ: chuẩn hóa rồi ghép từ dài nhất theo danh sách từ ghép (trích bằng pyvi)
function words(text) {
  const t = ml.normalize(text).match(/[\p{L}\p{N}]+/gu) || [], out = [];
  for (let i = 0, n; i < t.length; i += n) {
    for (n = 4; n > 1 && !COMPOUND.has(t.slice(i, i + n).join(' ')); n--);
    const w = t.slice(i, i + n).join('_');
    if (w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w)) out.push(w);
  }
  return out.slice(0, 60);
}
module.exports = ({ app, db, engine, needLogin, adminId }) => {
  try { db.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'viewer'"); } catch (e) { /* đã có cột */ }
  db.exec(`CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY, user_id INTEGER, text TEXT NOT NULL,
    product TEXT DEFAULT '', branch TEXT DEFAULT '', day TEXT DEFAULT '', label TEXT, score REAL, conf REAL,
    manual TEXT, words TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
  try { db.exec("ALTER TABLE comments ADD COLUMN topic TEXT DEFAULT ''"); } catch (e) { /* đã có cột */ }
  try { db.exec("ALTER TABLE comments ADD COLUMN aspects TEXT DEFAULT '{}'"); } catch (e) { /* đã có cột */ }
  const ROLES = ['admin', 'analyst', 'viewer'];
  const roleOf = u => u.id === adminId() ? 'admin' : (db.prepare('SELECT role FROM users WHERE id=?').get(u.id).role || 'viewer');
  const need = (...ok) => (req, res, next) => needLogin(req, res, () => {
    req.role = roleOf(req.user);
    ok.length === 0 || ok.includes(req.role) ? next() : res.status(403).json({ error: 'Vai trò ' + req.role + ' không có quyền này.' });
  });
  const A = need('admin', 'analyst'), ANY = need();
  const finalLabel = r => r.manual || r.label;

  app.get('/api/role', ANY, (req, res) => res.json({ username: req.user.username, role: req.role }));
  app.get('/api/users', need('admin'), (req, res) => res.json(
    db.prepare('SELECT id, username, role, created_at FROM users ORDER BY id').all()
      .map(u => ({ ...u, role: u.id === adminId() ? 'admin' : (u.role || 'viewer') }))));
  app.post('/api/users/:id/role', need('admin'), (req, res) => {
    const id = +req.params.id, role = req.body.role;
    if (!ROLES.includes(role) || id === adminId()) return res.status(400).json({ error: 'Không đổi được vai trò này.' });
    db.prepare('UPDATE users SET role=? WHERE id=?').run(role, id); res.json({ ok: true });
  });

  // Nhập bình luận: [{text, product, branch, day, label?}] -> chấm bằng bộ máy chủ, lưu kèm từ đã tách
  app.post('/api/comments/import', A, (req, res) => {
    const rows = Array.isArray(req.body.rows) ? req.body.rows.slice(0, 5000) : [];
    const useML = req.body.model !== 'lexicon';
    const eng = engine(), ins = db.prepare(`INSERT INTO comments(user_id,text,product,branch,day,label,score,conf,manual,words,topic,aspects)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`);
    let n = 0, badLabel = 0;
    db.transaction(() => rows.forEach(x => {
      const text = String(x.text || '').trim().slice(0, 2000); if (!text) return;
      const judge = useML ? t => ml.classify(eng.analyze(t), t) : t => eng.analyze(t);
      const r = judge(text), topic = ml.predict(text).topic, asp = JSON.stringify(eng.aspects(text, judge));
      const raw = String(x.label || '').normalize('NFC').trim().toLocaleLowerCase('vi');
      const m = ['Tích cực', 'Trung tính', 'Tiêu cực'].find(l => l.toLocaleLowerCase('vi') === raw) || null;
      if (raw && !m) badLabel++;
      ins.run(req.user.id, text, String(x.product || '').slice(0, 60), String(x.branch || '').slice(0, 60),
        /^\d{4}-\d{2}-\d{2}/.test(x.day || '') ? x.day.slice(0, 10) : '', r.label, r.score, r.confidence || 0, m,
        words(text).join(' '), topic, asp);
      n++;
    }))();
    res.json({ imported: n, badLabel });
  });
  const where = q => {
    const c = [], a = [];
    if (q.product) { c.push('product=?'); a.push(q.product); }
    if (q.branch) { c.push('branch=?'); a.push(q.branch); }
    if (q.from) { c.push('day>=?'); a.push(q.from); }
    if (q.to) { c.push('day<=?'); a.push(q.to + 'z'); }
    if (q.q) {   // LIKE của SQLite không đổi hoa/thường chữ có dấu nên lọc bằng JS
      const low = s => String(s).normalize('NFC').toLocaleLowerCase('vi'), key = low(q.q);
      c.push('id IN (SELECT value FROM json_each(?))');
      a.push(JSON.stringify(db.prepare('SELECT id, text FROM comments').all().filter(r => low(r.text).includes(key)).map(r => r.id)));
    }
    if (q.label) { c.push('COALESCE(manual,label)=?'); a.push(q.label); }
    return [c.length ? ' WHERE ' + c.join(' AND ') : '', a];
  };
  app.get('/api/comments', ANY, (req, res) => {
    const [w, a] = where(req.query || {});
    res.json(db.prepare('SELECT id,text,product,branch,day,label,manual,conf FROM comments' + w + ' ORDER BY id DESC LIMIT 300').all(...a));
  });
  app.post('/api/comments/:id/label', A, (req, res) => {
    const l = ['Tích cực', 'Trung tính', 'Tiêu cực', ''].includes(req.body.label) ? req.body.label : null;
    if (l === null) return res.status(400).json({ error: 'Nhãn không hợp lệ.' });
    db.prepare('UPDATE comments SET manual=? WHERE id=?').run(l || null, +req.params.id); res.json({ ok: true });
  });
  app.delete('/api/comments', need('admin'), (req, res) => { db.exec('DELETE FROM comments'); res.json({ ok: true }); });

  // Báo cáo: theo sản phẩm/chi nhánh/tháng, xu hướng theo ngày, từ nổi bật theo từng loại cảm xúc
  function report(q) {
    const [w, a] = where(q), rows = db.prepare('SELECT * FROM comments' + w).all(...a);
    const col = { 'Tích cực': 'pos', 'Trung tính': 'neu', 'Tiêu cực': 'neg' };
    const blank = () => ({ pos: 0, neu: 0, neg: 0, unk: 0, n: 0 });
    const grp = {}, trend = {}, words = { pos: {}, neu: {}, neg: {} };
    for (const r of rows) {
      const k = col[finalLabel(r)] || 'unk', by = q.group === 'branch' ? r.branch : q.group === 'topic' ? r.topic : q.group === 'month' ? r.day.slice(0, 7) : r.product;
      const add = (m, key, c) => { (m[key] = m[key] || blank())[c]++; m[key].n++; };
      add(trend, r.day || '(không rõ)', k);
      if (q.group !== 'aspect') add(grp, by || '(không rõ)', k);
      else for (const [a, v] of Object.entries(JSON.parse(r.aspects || '{}'))) add(grp, a, v > 0.15 ? 'pos' : v < -0.15 ? 'neg' : 'neu');
      if (words[k]) (r.words || '').split(' ').filter(Boolean).forEach(t => { words[k][t] = (words[k][t] || 0) + 1; });
    }
    const top = o => Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, 40);
    return { total: rows.length, groups: Object.entries(grp).map(([key, v]) => ({ key, ...v })),
      unk: rows.filter(r => !col[finalLabel(r)]).length,
      trend: Object.entries(trend).sort().map(([day, v]) => ({ day, ...v })),
      words: { pos: top(words.pos), neu: top(words.neu), neg: top(words.neg) } };
  }
  app.get('/api/report', ANY, (req, res) => res.json(report(req.query || {})));
  // Excel: bảng HTML (.xls) mở trực tiếp bằng Excel, không cần thư viện ngoài
  app.get('/api/report.xls', ANY, (req, res) => {
    const r = report(req.query || {}), e = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const t = (h, rows) => '<table border="1"><tr>' + h.map(x => '<th>' + x + '</th>').join('') + '</tr>' +
      rows.map(x => '<tr>' + x.map(c => '<td>' + e(c) + '</td>').join('') + '</tr>').join('') + '</table><br>';
    res.setHeader('Content-Type', 'application/vnd.ms-excel; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="bao_cao_cam_xuc.xls"');
    res.send('<meta charset="utf-8">' + t(['Nhóm', 'Tích cực', 'Trung tính', 'Tiêu cực', 'Chưa đủ TT', 'Tổng'], r.groups.map(g => [g.key, g.pos, g.neu, g.neg, g.unk, g.n])) +
      t(['Ngày', 'Tích cực', 'Trung tính', 'Tiêu cực'], r.trend.map(g => [g.day, g.pos, g.neu, g.neg])));
  });
};

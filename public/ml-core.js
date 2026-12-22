/* ml-core.js · Tiền xử lý + suy luận TF-IDF + Logistic Regression, dùng chung cho trình duyệt và máy chủ.
   Bước chuẩn hóa phải giống hàm chuan_hoa() trong ai/danh_gia.py. Do AI (Claude) viết. */
'use strict';
(function (root) {
  const TONE = {};  // "hoà" -> "hòa", "thuỷ" -> "thủy"
  [['o', 'a', 'òóỏõọ', 'àáảãạ'], ['o', 'e', 'òóỏõọ', 'èéẻẽẹ'], ['u', 'y', 'ùúủũụ', 'ỳýỷỹỵ']].forEach(([a, b, first, second]) =>
    [...second].forEach((c, i) => { TONE[a + c] = first[i] + b; }));
  // Phủ định một từ chê thì đảo nghĩa: "không khó" -> "dễ"
  const NEG = { 'khó hiểu': 'dễ hiểu', 'khó': 'dễ', 'tệ': 'ổn', 'chán': 'thú vị', 'nhàm chán': 'thú vị' };
  const NEG_RE = /(?<![\p{L}])(?:không|chẳng|chả) (?:hề )?(khó hiểu|nhàm chán|khó|tệ|chán)(?![\p{L}])(?! (?:gì|nào))/gu;
  function create(M, TEEN) {
    const EMOJI = Object.keys(TEEN).filter(k => !/[\p{L}\p{N}]/u.test(k));
    function normalize(text) {
      let t = String(text).normalize('NFC').toLowerCase();
      t = t.replace(/(o[àáảãạèéẻẽẹ]|(?<!q)u[ỳýỷỹỵ])(?![\p{L}])/gu, m => TONE[m] || m);
      for (const e of EMOJI) t = t.split(e).join(' ' + TEEN[e] + ' ');
      return t.replace(/(\p{L})\1{2,}/gu, '$1')                      // "quááá" -> "quá"
        .replace(/[\p{L}\p{N}_]+/gu, w => (Object.hasOwn(TEEN, w) ? TEEN[w] : w));
    }
    function vectorize(text) {
      const t = normalize(text).replace(NEG_RE, (m, w) => NEG[w]).match(/[\p{L}\p{N}_]+/gu) || [];
      const grams = t.concat(t.slice(1).map((w, i) => t[i] + ' ' + w)), tf = new Map();
      for (const g of grams) if (Object.hasOwn(M.vocab, g)) tf.set(M.vocab[g], (tf.get(M.vocab[g]) || 0) + 1);
      const x = [...tf].map(([i, n]) => [i, (1 + Math.log(n)) * M.idf[i]]);
      const norm = Math.hypot(...x.map(p => p[1])) || 1;
      return x.map(([i, v]) => [i, v / norm]);
    }
    function softmax(x, head) {
      const z = head.w.map((w, k) => x.reduce((s, [i, v]) => s + w[i] * v, head.b[k]));
      const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), sum = e.reduce((a, b) => a + b);
      return e.map(v => v / sum);
    }
    function predict(text) {
      const x = vectorize(text), p = softmax(x, M.sent), k = p.indexOf(Math.max(...p)), a = softmax(x, M.topic);
      return { label: M.labels[k], confidence: +p[k].toFixed(3), score: +(p[2] - p[0]).toFixed(3),
        topic: M.topics[a.indexOf(Math.max(...a))], known: x.length > 0 };
    }
    /* Gộp mô hình vào kết quả của bộ luật: mô hình quyết định nhãn; bộ luật giữ phần tô màu từ.
       Nhãn đã được quản trị duyệt (corrected) được giữ nguyên. */
    function classify(base, text) {
      if (base.corrected) return base;
      const p = predict(text);
      if (!p.known) return base;
      if (base.label === 'Trung tính' && /\?/.test(text)) return base;   // câu hỏi không kèm từ cảm xúc
      return { ...base, label: p.label, score: p.score, confidence: p.confidence, unknown: false, viaModel: false, hasSignal: true,
        level: p.confidence >= 0.75 ? 'Cao' : p.confidence >= 0.55 ? 'Vừa' : 'Thấp' };
    }
    return { normalize, predict, classify };
  }
  if (typeof module === 'object' && module.exports) module.exports = create;
  else root.createML = create;
})(this);

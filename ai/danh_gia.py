"""Huấn luyện/đánh giá trên UIT-VSFC (train -> test chuẩn). Chạy từ thư mục dự án:  python ai/danh_gia.py
Sinh: ai/KET_QUA.md, ai/loi_phan_loai.csv, ai/model_tfidf.json (web dùng). Một phần do AI (Claude) viết."""
import json, re, time, csv, os, subprocess, unicodedata
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.metrics import accuracy_score, f1_score, confusion_matrix, precision_recall_fscore_support
L = ['Tiêu cực', 'Trung tính', 'Tích cực']
T = ['Giảng viên', 'Chương trình đào tạo', 'Cơ sở vật chất', 'Khác']
def read(s, f): return open(f'du_lieu/uit_vsfc/{s}/{f}.txt', encoding='utf-8').read().strip('\n').split('\n')
Xtr, Xte = read('train', 'sents'), read('test', 'sents')
ytr, yte = [int(v) for v in read('train', 'sentiments')], [int(v) for v in read('test', 'sentiments')]
atr, ate = [int(v) for v in read('train', 'topics')], [int(v) for v in read('test', 'topics')]
TOKEN = r'(?u)\b\w+\b'
TEEN = json.load(open('public/teencode.json', encoding='utf-8'))
EMOJI = [k for k in TEEN if not re.search(r'\w', k)]
TONE = {a + c: first[i] + b for a, b, first, second in [('o', 'a', 'òóỏõọ', 'àáảãạ'), ('o', 'e', 'òóỏõọ', 'èéẻẽẹ'), ('u', 'y', 'ùúủũụ', 'ỳýỷỹỵ')] for i, c in enumerate(second)}
def chuan_hoa(s):  # giống normalize() trong public/ml-core.js
    s = unicodedata.normalize('NFC', s).lower()
    s = re.sub(r'(o[àáảãạèéẻẽẹ]|(?<!q)u[ỳýỷỹỵ])(?![^\W\d_])', lambda m: TONE.get(m.group(), m.group()), s)
    for e in EMOJI: s = s.replace(e, ' ' + TEEN[e] + ' ')
    s = re.sub(r'([^\W\d_])\1{2,}', r'\1', s)
    return re.sub(r'\w+', lambda m: TEEN.get(m.group(), m.group()), s)
def tfidf(): return TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, token_pattern=TOKEN)
res, preds = [], {}
def add(name, p, ttr, tpr): preds[name] = p; res.append((name, accuracy_score(yte, p), f1_score(yte, p, average='macro'), ttr, tpr / len(yte) * 1000))
def fit(name, clf, A, B):
    t = time.time(); clf.fit(A, ytr); a = time.time() - t; t = time.time(); p = clf.predict(B); add(name, p, a, time.time() - t)
    return clf
t = time.time(); vec = tfidf(); A = vec.fit_transform([chuan_hoa(s) for s in Xtr]); tv = time.time() - t; t = time.time(); B = vec.transform([chuan_hoa(s) for s in Xte]); tb = time.time() - t
lr = fit('TF-IDF + Logistic Regression', LogisticRegression(C=4, max_iter=2000, class_weight='balanced'), A, B)
fit('TF-IDF + Linear SVM', LinearSVC(C=0.5, class_weight='balanced'), A, B)
res = [(n, a, f, x + tv, y + tb / len(yte) * 1000) for n, a, f, x, y in res]
if os.path.exists('ai/phobert_train.npy'):
    fit('PhoBERT (đặc trưng) + LR', LogisticRegression(C=1, max_iter=3000, class_weight='balanced'), np.load('ai/phobert_train.npy').astype('float32'), np.load('ai/phobert_test.npy').astype('float32'))
# Tiền xử lý: chuẩn hóa Unicode, emoji đã mã hóa, teencode/viết tắt, tách từ pyvi
try:
    from pyvi import ViTokenizer
    def pre(s): return ViTokenizer.tokenize(chuan_hoa(s))
    v2 = tfidf(); t = time.time(); A2 = v2.fit_transform([pre(s) for s in Xtr]); a2 = time.time() - t; t = time.time(); B2 = v2.transform([pre(s) for s in Xte]); b2 = time.time() - t
    fit('Tiền xử lý + pyvi + TF-IDF + SVM', LinearSVC(C=0.5, class_weight='balanced'), A2, B2)
    n, a, f, x, y = res[-1]; res[-1] = (n, a, f, x + a2, y + b2 / len(yte) * 1000)
except ImportError: print('Chưa cài pyvi, bỏ qua bước tách từ.')
# Bộ máy từ điển + luật đang có trên web (chưa đủ thông tin = Trung tính)
try:
    code = open('eval.js', encoding='utf-8').read()
    json.dump(Xte, open('/tmp/x.json', 'w'))
    js = "const loadEngine=require('./engine');const en=loadEngine();console.log(JSON.stringify(require('/tmp/x.json').map(s=>en.analyze(s).label)))"
    t = time.time(); out = subprocess.check_output(['node', '-e', js]); dt = time.time() - t
    add('Từ điển + luật (đối chứng)', np.array([L.index(v) if v in L else 1 for v in json.loads(out)]), 0, dt)
except Exception as ex: print('Bỏ qua từ điển:', ex)
topic = LogisticRegression(C=4, max_iter=2000, class_weight='balanced').fit(A, atr); tp = topic.predict(B)
md = ['# Kết quả đánh giá trên UIT-VSFC', '', f'Train {len(ytr)} câu, test {len(yte)} câu (chia sẵn của tác giả).', '', '## Tỉ lệ lớp', '| Lớp | Train | Test |', '|---|---|---|']
md += [f'| {n} | {ytr.count(i)} ({ytr.count(i)/len(ytr):.1%}) | {yte.count(i)} ({yte.count(i)/len(yte):.1%}) |' for i, n in enumerate(L)]
md += ['', '## So sánh mô hình', '| Mô hình | Accuracy | Macro-F1 | Huấn luyện (s) | Dự đoán (ms/câu) |', '|---|---|---|---|---|']
md += [f'| {n} | {a:.3f} | {f:.3f} | {x:.1f} | {y:.3f} |' for n, a, f, x, y in res]
md += ['', 'Thời gian của PhoBERT chỉ tính bộ phân loại, CHƯA gồm thời gian PhoBERT mã hóa câu (chạy ai/phobert_colab.py để đo).']
for n, p in preds.items():
    pr, rc, f1, _ = precision_recall_fscore_support(yte, p, labels=[0, 1, 2], zero_division=0)
    cm = confusion_matrix(yte, p, labels=[0, 1, 2])
    md += ['', f'## {n}', '| Thật \\ Đoán | ' + ' | '.join(L) + ' | Precision | Recall | F1 |', '|---' * 7 + '|']
    md += [f'| {L[i]} | ' + ' | '.join(map(str, cm[i])) + f' | {pr[i]:.3f} | {rc[i]:.3f} | {f1[i]:.3f} |' for i in range(3)]
groups = {'Phủ định': r'\b(không|chưa|chẳng|chả|đừng|ko|k)\b', 'Vừa khen vừa chê': r'\b(nhưng|tuy|mỗi tội|song)\b',
          'Ký hiệu/viết tắt': r'(colon\w+|wzjwz|\b(gv|sv|ko|đc|dc)\b)', 'Nghi mỉa mai': r'\b(quá ha|hay lắm|tuyệt vời ông mặt trời|cơ đấy|thật đấy)\b'}
md += ['', '## Phân tích lỗi (TF-IDF + LR)', '| Nhóm (theo mẫu từ khóa) | Số câu test | Sai | Tỉ lệ sai |', '|---|---|---|---|']
p = preds['TF-IDF + Logistic Regression']
for g, r in groups.items():
    ix = [i for i, s in enumerate(Xte) if re.search(r, s)]; w = sum(p[i] != yte[i] for i in ix)
    md.append(f'| {g} | {len(ix)} | {w} | {w/len(ix):.1%} |' if ix else f'| {g} | 0 | 0 | - |')
with open('ai/loi_phan_loai.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['binh_luan', 'nhan_that', 'du_doan'])
    w.writerows([s, L[a], L[b]] for s, a, b in zip(Xte, yte, p) if a != b)
md += ['', '## Khía cạnh (chủ đề) - TF-IDF + LR', f'Accuracy {accuracy_score(ate, tp):.3f}, macro-F1 {f1_score(ate, tp, average="macro"):.3f} (' + ', '.join(T) + ').']
if os.path.exists('ai/KET_QUA_PHOBERT.md'):  # kết quả tinh chỉnh chạy riêng trên Colab
    md += ['', open('ai/KET_QUA_PHOBERT.md', encoding='utf-8').read().strip().replace('# ', '## ', 1)]
open('ai/KET_QUA.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
words = vec.get_feature_names_out()
json.dump({'labels': L, 'topics': T, 'vocab': {w: i for i, w in enumerate(words)}, 'idf': vec.idf_.round(4).tolist(),
  'sent': {'w': lr.coef_.round(3).tolist(), 'b': lr.intercept_.round(4).tolist()},
  'topic': {'w': topic.coef_.round(3).tolist(), 'b': topic.intercept_.round(4).tolist()}}, open('public/model_tfidf.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('\n'.join(md))

# Từ ghép (pyvi) gặp ít nhất 3 lần trong tập train, dùng để tách từ cho đám mây từ trên web
from collections import Counter
from pyvi import ViTokenizer
c = Counter(w.replace('_', ' ') for s in Xtr for w in ViTokenizer.tokenize(chuan_hoa(s)).split() if '_' in w)
json.dump(sorted(w for w, n in c.items() if n >= 3), open('public/tu_ghep.json', 'w', encoding='utf-8'), ensure_ascii=False)

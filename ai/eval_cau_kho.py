"""Đánh giá theo loại câu khó (ai/test_cau_kho.csv, do AI soạn). Chạy: python ai/eval_cau_kho.py"""
import csv, json, subprocess
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
L = ['Tiêu cực', 'Trung tính', 'Tích cực']
def read(f): return open(f'du_lieu/uit_vsfc/train/{f}.txt', encoding='utf-8').read().strip('\n').split('\n')
rows = list(csv.DictReader(open('ai/test_cau_kho.csv', encoding='utf-8-sig'))); X = [r['binh_luan'] for r in rows]
v = TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, token_pattern=r'(?u)\b\w+\b'); A = v.fit_transform(read('sents')); y = [int(i) for i in read('sentiments')]
P = {}
for name, m in [('TF-IDF + LR', LogisticRegression(C=4, max_iter=2000, class_weight='balanced')), ('TF-IDF + SVM', LinearSVC(C=0.5, class_weight='balanced'))]:
    P[name] = [L[i] for i in m.fit(A, y).predict(v.transform(X))]
js = "const e=require('./engine')();console.log(JSON.stringify(JSON.parse(require('fs').readFileSync(0,'utf8')).map(s=>e.analyze(s).label)))"
P['Từ điển + luật'] = json.loads(subprocess.check_output(['node', '-e', js], input=json.dumps(X).encode(), stderr=subprocess.DEVNULL))
print('| Loại câu khó | Số câu | ' + ' | '.join(P) + ' |\n' + '|---' * (len(P) + 2) + '|')
for k in dict.fromkeys(r['loai'] for r in rows):
    ix = [i for i, r in enumerate(rows) if r['loai'] == k]
    print(f'| {k} | {len(ix)} | ' + ' | '.join(f"{sum(p[i] == rows[i]['nhan'] for i in ix)}/{len(ix)}" for p in P.values()) + ' |')
print('| Tổng | %d | ' % len(rows) + ' | '.join(f"{sum(a == r['nhan'] for a, r in zip(p, rows))}/{len(rows)}" for p in P.values()) + ' |')

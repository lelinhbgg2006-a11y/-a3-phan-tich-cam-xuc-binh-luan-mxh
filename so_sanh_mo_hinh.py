"""So sánh mô hình: TF-IDF + Logistic Regression / SVM (và tùy chọn PhoBERT).
Chạy: python so_sanh_mo_hinh.py data.csv [--phobert]   (cần scikit-learn; --phobert cần transformers, torch, mạng)
Cột: binh_luan, nhan. Báo cáo accuracy, macro-F1, ma trận nhầm lẫn, tỉ lệ lớp, thời gian chạy.
Độ đồng thuận người gán nhãn: python so_sanh_mo_hinh.py --kappa nguoi1.csv nguoi2.csv (cùng thứ tự dòng, cột nhan)."""
import sys, time, csv
from collections import Counter
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score, confusion_matrix, classification_report, cohen_kappa_score

def doc(p):
    with open(p, encoding='utf-8-sig') as f: r = list(csv.DictReader(f))
    return [x['binh_luan'] for x in r], [x['nhan'] for x in r]

if sys.argv[1] == '--kappa':
    a, b = doc(sys.argv[2])[1], doc(sys.argv[3])[1]
    print('Cohen kappa =', round(cohen_kappa_score(a, b), 3), '| đồng thuận thô =', round(sum(x == y for x, y in zip(a, b)) / len(a), 3)); sys.exit()

X, y = doc(sys.argv[1]); print('Số mẫu:', len(y), '| tỉ lệ lớp:', dict(Counter(y)))
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
models = {'TF-IDF + Logistic Regression': LogisticRegression(max_iter=1000, class_weight='balanced'),
          'TF-IDF + Linear SVM': LinearSVC(class_weight='balanced')}
def report(name, pred, t_train, t_pred):
    print(f'\n=== {name} ===\nAccuracy {accuracy_score(yte, pred):.3f} | macro-F1 {f1_score(yte, pred, average="macro"):.3f} | huấn luyện {t_train:.2f}s | dự đoán {t_pred*1000:.1f} ms/{len(yte)} câu')
    print(classification_report(yte, pred, digits=3)); print(confusion_matrix(yte, pred, labels=sorted(set(y))))
for name, clf in models.items():
    vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, lowercase=True)
    t0 = time.time(); clf.fit(vec.fit_transform(Xtr), ytr); t1 = time.time()
    pred = clf.predict(vec.transform(Xte)); report(name, pred, t1 - t0, time.time() - t1)
if '--phobert' in sys.argv:   # mô hình pretrained tiếng Việt: tinh chỉnh nhanh bằng Hugging Face (cần GPU/CPU mạnh)
    from transformers import pipeline  # noqa
    print('\nPhoBERT: dùng transformers.Trainer với vinai/phobert-base-v2 trên Xtr, rồi gọi report(...) như trên (cần VnCoreNLP tách từ).')

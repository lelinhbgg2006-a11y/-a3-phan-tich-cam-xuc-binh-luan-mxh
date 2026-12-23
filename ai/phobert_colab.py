"""Tinh chỉnh ViSoBERT trên UIT-VSFC, đo cả thời gian mã hóa. Chạy trên Google Colab (GPU) trong thư mục dự án:
  pip install transformers torch pyvi scikit-learn ; python ai/phobert_colab.py
Do AI (Claude) viết; CHƯA được chạy thử (máy soạn không tải được ViSoBERT)."""
import time, torch
from torch.utils.data import DataLoader
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sklearn.metrics import accuracy_score, f1_score, confusion_matrix
def load(s):
    r = lambda f: open(f'du_lieu/uit_vsfc/{s}/{f}.txt', encoding='utf-8').read().strip('\n').split('\n')
    return [(t, int(y)) for t, y in zip(r('sents'), r('sentiments'))]
tok = AutoTokenizer.from_pretrained('uitnlp/visobert')
dev = 'cuda' if torch.cuda.is_available() else 'cpu'
model = AutoModelForSequenceClassification.from_pretrained('uitnlp/visobert', num_labels=3).to(dev)
def collate(b):
    e = tok([t for t, _ in b], padding=True, truncation=True, max_length=128, return_tensors='pt')
    e['labels'] = torch.tensor([y for _, y in b]); return e.to(dev)
torch.manual_seed(42)
opt = torch.optim.AdamW(model.parameters(), lr=2e-5)
t = time.time(); model.train()
for epoch in range(3):
    for b in DataLoader(load('train'), 32, shuffle=True, collate_fn=collate):
        model(**b).loss.backward(); opt.step(); opt.zero_grad()
    print('xong epoch', epoch + 1)
train_s = time.time() - t; model.eval(); y, p = [], []; t = time.time()
with torch.no_grad():
    for b in DataLoader(load('test'), 32, collate_fn=collate):
        y += b['labels'].tolist(); p += model(**b).logits.argmax(1).tolist()
ms = (time.time() - t) / len(y) * 1000
print(f'Accuracy {accuracy_score(y, p):.3f} | macro-F1 {f1_score(y, p, average="macro"):.3f} | train {train_s:.0f}s | {ms:.2f} ms/câu ({dev})')
cm = confusion_matrix(y, p); print(cm)
open('ai/KET_QUA_PHOBERT.md', 'w', encoding='utf-8').write(
    f'# ViSoBERT tinh chỉnh (3 epoch, {dev})\n\n| Accuracy | Macro-F1 | Huấn luyện (s) | Dự đoán gồm mã hóa (ms/câu) |\n|---|---|---|---|\n'
    f'| {accuracy_score(y, p):.3f} | {f1_score(y, p, average="macro"):.3f} | {train_s:.0f} | {ms:.2f} |\n\nMa trận nhầm lẫn (hàng: thật, cột: đoán; Tiêu cực, Trung tính, Tích cực)\n\n```\n{cm}\n```\n')

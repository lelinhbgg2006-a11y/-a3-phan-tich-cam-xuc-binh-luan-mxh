"""So sánh với LLM API trên 200 câu test UIT-VSFC. CHƯA chạy (cần khóa). Do AI (Claude) viết.
  pip install anthropic scikit-learn ; đặt biến môi trường ANTHROPIC_API_KEY ; python ai/so_sanh_llm.py"""
import random, time, anthropic
from sklearn.metrics import accuracy_score, f1_score
def read(f): return open(f'du_lieu/uit_vsfc/test/{f}.txt', encoding='utf-8').read().strip('\n').split('\n')
X, y = read('sents'), [int(v) for v in read('sentiments')]
ix = random.Random(42).sample(range(len(X)), 200); c = anthropic.Anthropic(); p = []; t = time.time()
for i in ix:
    r = c.messages.create(model='claude-haiku-5-5', max_tokens=500, messages=[{'role': 'user', 'content':
        'Phân loại cảm xúc phản hồi sinh viên. Chỉ trả một chữ số: 0 tiêu cực, 1 trung tính, 2 tích cực.\n' + X[i]}])
    s = ''.join(b.text for b in r.content if b.type == 'text').strip(); p.append(int(s[0]) if s[:1] in ('0', '1', '2') else 1)
g = [y[i] for i in ix]
print(f'Accuracy {accuracy_score(g, p):.3f} | macro-F1 {f1_score(g, p, average="macro"):.3f} | {(time.time()-t)/len(ix):.2f}s/câu')

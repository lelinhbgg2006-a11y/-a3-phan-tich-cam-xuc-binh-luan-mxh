# ViSoBERT tinh chỉnh (uitnlp/visobert, 3 epoch, GPU T4 trên Google Colab)

| Accuracy | Macro-F1 | Huấn luyện (s) | Dự đoán gồm mã hóa (ms/câu) |
|---|---|---|---|
| 0.909 | 0.769 | 442 | 4.28 |

| Thật \ Đoán | Tiêu cực | Trung tính | Tích cực | Precision | Recall | F1 |
|---|---|---|---|---|---|---|
| Tiêu cực | 1336 | 23 | 50 | 0.906 | 0.948 | 0.927 |
| Trung tính | 50 | 61 | 56 | 0.575 | 0.365 | 0.447 |
| Tích cực | 88 | 22 | 1480 | 0.933 | 0.931 | 0.932 |

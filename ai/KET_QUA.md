# Kết quả đánh giá trên UIT-VSFC

Train 11426 câu, test 3166 câu (chia sẵn của tác giả).

## Tỉ lệ lớp
| Lớp | Train | Test |
|---|---|---|
| Tiêu cực | 5325 (46.6%) | 1409 (44.5%) |
| Trung tính | 458 (4.0%) | 167 (5.3%) |
| Tích cực | 5643 (49.4%) | 1590 (50.2%) |

## So sánh mô hình
| Mô hình | Accuracy | Macro-F1 | Huấn luyện (s) | Dự đoán (ms/câu) |
|---|---|---|---|---|
| TF-IDF + Logistic Regression | 0.882 | 0.729 | 1.0 | 0.030 |
| TF-IDF + Linear SVM | 0.893 | 0.734 | 0.6 | 0.030 |
| PhoBERT (đặc trưng) + LR | 0.894 | 0.771 | 2.8 | 0.002 |
| Tiền xử lý + pyvi + TF-IDF + SVM | 0.893 | 0.729 | 2.1 | 0.167 |
| Từ điển + luật (đối chứng) | 0.633 | 0.514 | 0.0 | 0.215 |

Thời gian của PhoBERT chỉ tính bộ phân loại, CHƯA gồm thời gian PhoBERT mã hóa câu (chạy ai/phobert_colab.py để đo).

## TF-IDF + Logistic Regression
| Thật \ Đoán | Tiêu cực | Trung tính | Tích cực | Precision | Recall | F1 |
|---|---|---|---|---|---|---|
| Tiêu cực | 1310 | 60 | 39 | 0.880 | 0.930 | 0.904 |
| Trung tính | 62 | 62 | 43 | 0.354 | 0.371 | 0.363 |
| Tích cực | 116 | 53 | 1421 | 0.945 | 0.894 | 0.919 |

## TF-IDF + Linear SVM
| Thật \ Đoán | Tiêu cực | Trung tính | Tích cực | Precision | Recall | F1 |
|---|---|---|---|---|---|---|
| Tiêu cực | 1343 | 26 | 40 | 0.878 | 0.953 | 0.914 |
| Trung tính | 65 | 51 | 51 | 0.459 | 0.305 | 0.367 |
| Tích cực | 122 | 34 | 1434 | 0.940 | 0.902 | 0.921 |

## PhoBERT (đặc trưng) + LR
| Thật \ Đoán | Tiêu cực | Trung tính | Tích cực | Precision | Recall | F1 |
|---|---|---|---|---|---|---|
| Tiêu cực | 1275 | 96 | 38 | 0.938 | 0.905 | 0.921 |
| Trung tính | 28 | 102 | 37 | 0.368 | 0.611 | 0.459 |
| Tích cực | 57 | 79 | 1454 | 0.951 | 0.914 | 0.932 |

## Tiền xử lý + pyvi + TF-IDF + SVM
| Thật \ Đoán | Tiêu cực | Trung tính | Tích cực | Precision | Recall | F1 |
|---|---|---|---|---|---|---|
| Tiêu cực | 1336 | 30 | 43 | 0.882 | 0.948 | 0.914 |
| Trung tính | 65 | 50 | 52 | 0.427 | 0.299 | 0.352 |
| Tích cực | 113 | 37 | 1440 | 0.938 | 0.906 | 0.922 |

## Từ điển + luật (đối chứng)
| Thật \ Đoán | Tiêu cực | Trung tính | Tích cực | Precision | Recall | F1 |
|---|---|---|---|---|---|---|
| Tiêu cực | 519 | 494 | 396 | 0.909 | 0.368 | 0.524 |
| Trung tính | 18 | 95 | 54 | 0.126 | 0.569 | 0.206 |
| Tích cực | 34 | 165 | 1391 | 0.756 | 0.875 | 0.811 |

## Phân tích lỗi (TF-IDF + LR)
| Nhóm (theo mẫu từ khóa) | Số câu test | Sai | Tỉ lệ sai |
|---|---|---|---|
| Phủ định | 656 | 91 | 13.9% |
| Vừa khen vừa chê | 135 | 27 | 20.0% |
| Ký hiệu/viết tắt | 104 | 16 | 15.4% |
| Nghi mỉa mai | 0 | 0 | - |

## Khía cạnh (chủ đề) - TF-IDF + LR
Accuracy 0.827, macro-F1 0.730 (Giảng viên, Chương trình đào tạo, Cơ sở vật chất, Khác).

## ViSoBERT tinh chỉnh (uitnlp/visobert, 3 epoch, GPU T4 trên Google Colab)

| Accuracy | Macro-F1 | Huấn luyện (s) | Dự đoán gồm mã hóa (ms/câu) |
|---|---|---|---|
| 0.909 | 0.769 | 442 | 4.28 |

| Thật \ Đoán | Tiêu cực | Trung tính | Tích cực | Precision | Recall | F1 |
|---|---|---|---|---|---|---|
| Tiêu cực | 1336 | 23 | 50 | 0.906 | 0.948 | 0.927 |
| Trung tính | 50 | 61 | 56 | 0.575 | 0.365 | 0.447 |
| Tích cực | 88 | 22 | 1480 | 0.933 | 0.931 | 0.932 |

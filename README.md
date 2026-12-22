# Phân tích cảm xúc & ý kiến phản hồi sinh viên tiếng Việt
Chủ đề 12, học phần Thực hành 1 (INF302). Miền dữ liệu: giáo dục.

## Chạy
Cần Node.js 22.13 trở lên, không cần cài gói nào.

    npm start          # http://localhost:3000
    npm test

Tài khoản quản trị: `admin` / `123456` (đổi bằng `ADMIN_PASSWORD` trong `.env`).
Vai trò: Quản trị viên, Nhà phân tích, Người xem (mặc định khi đăng ký; quản trị cấp quyền ở trang Dữ liệu & Báo cáo).
Chạy thử báo cáo: nhập tệp `data/mau_binh_luan.csv`.

## Mô hình
    pip install numpy scikit-learn pyvi
    npm run danh-gia   # huấn luyện lại, ghi ai/KET_QUA.md và public/model_tfidf.json

ViSoBERT tinh chỉnh (kết quả ở `ai/KET_QUA_PHOBERT.md`): mở `ai/phobert_colab.ipynb` trên Google Colab (GPU). So sánh LLM: `python ai/so_sanh_llm.py` (cần khóa API).

Độ đồng thuận hai người gán nhãn: `node kiemtra_kappa.js`.

## Cấu trúc
- `server.js`, `qlbl.js`: API, phân quyền, quản lý dữ liệu, báo cáo
- `public/`: giao diện; `ml-core.js` tiền xử lý và suy luận; `script.js` bộ luật và khía cạnh
- `ai/`: huấn luyện, đánh giá, phân tích lỗi
- `tests/`: kiểm thử; `data/`: dữ liệu mẫu giả lập; `du_lieu/`: UIT-VSFC
- - `docs/`: báo cáo, sơ đồ ERD, user flow

## Nguồn và phần do AI sinh
- Dữ liệu: UIT-VSFC (UIT NLP Group), xem `du_lieu/uit_vsfc/README.txt` để trích dẫn.
- Mô hình/thư viện: scikit-learn, pyvi, PhoBERT (vinai/phobert-base-v2, dùng làm đặc trưng), ViSoBERT (uitnlp/visobert, tinh chỉnh).
- Mã do AI (Claude) viết hoặc sửa: tiền xử lý, suy luận, huấn luyện/đánh giá, phần chuyển sang miền giáo dục, kiểm thử mô hình, README, dữ liệu mẫu. Nhóm thực hiện: chọn đề, gán nhãn, chạy huấn luyện trên Colab, chạy thử.

## Giới hạn đã biết
- Lớp Trung tính ít dữ liệu nên nhận kém (xem `ai/KET_QUA.md`).
- Khía cạnh nhận bằng từ khóa; mỉa mai chỉ bắt được một số mẫu.
- Mô hình học từ phản hồi sinh viên, không dùng cho miền khác.

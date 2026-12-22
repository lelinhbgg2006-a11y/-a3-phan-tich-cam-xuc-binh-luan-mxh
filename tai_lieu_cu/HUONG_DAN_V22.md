# v22: mô hình học máy trên UIT-VSFC
- Chạy web: `npm start`. Ở "Dữ liệu & Báo cáo" chọn mô hình TF-IDF trước khi nhập CSV; chọn báo cáo "theo khía cạnh".
- Đánh giá lại: `python ai/danh_gia.py` (cần scikit-learn). Kết quả: `ai/KET_QUA.md`, câu sai: `ai/loi_phan_loai.csv`.
- PhoBERT tinh chỉnh (Colab, GPU): `python ai/phobert_colab.py` (chưa chạy thử), rồi chép số liệu vào báo cáo.
- Kappa: hai người gán `ai/gan_nhan_nguoi1.csv`, `ai/gan_nhan_nguoi2.csv`, rồi `python so_sanh_mo_hinh.py --kappa ...`
- Phần do AI (Claude) viết: thư mục `ai/` (mã), `ml.js`, phần tích hợp trong `qlbl.js` và `quan-ly`.

- Nhập dữ liệu: tệp CSV hoặc .xlsx (trang đầu), hoặc gõ ở mục "Nhập tay" (Quản trị viên, Nhà phân tích).
- v24: bỏ lấy bình luận TikTok/Facebook (chỉ còn YouTube API). Khía cạnh: `node ai/eval_khia_canh.js`. LLM: `python ai/so_sanh_llm.py` (cần khóa).

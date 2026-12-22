# Bản v20: bổ sung theo đề "Hệ thống phân tích cảm xúc và ý kiến khách hàng tiếng Việt"
Chạy: `npm start`, mở http://localhost:3000, đăng nhập `admin` / `123456`, bấm **Dữ liệu & Báo cáo** (quan-ly.html).

| Module trong đề | Nơi làm |
|---|---|
| 3 vai trò | `qlbl.js` + màn quản lý người dùng: Quản trị viên (mọi quyền), Nhà phân tích (nhập, gán nhãn), Người xem (chỉ xem). Người mới đăng ký mặc định là Người xem, admin nâng quyền. |
| Quản lý dữ liệu | Nhập CSV (`binh_luan,san_pham,chi_nhanh,ngay,nhan`), tìm kiếm, lọc, gán nhãn tay. |
| Tiền xử lý, phân loại, khía cạnh | Giữ từ bản cũ (`public/script.js`, `slang.js`). |
| Trực quan hóa | Biểu đồ cảm xúc theo thời gian, đám mây từ theo từng loại cảm xúc. |
| Báo cáo | Theo sản phẩm / chi nhánh / tháng; xuất Excel (.xls) và PDF (in trang, chọn "Lưu thành PDF"). |
| Mô hình + đánh giá | `python so_sanh_mo_hinh.py data.csv`: TF-IDF + Logistic Regression và SVM, accuracy, macro-F1, ma trận nhầm lẫn, thời gian chạy. `--kappa a.csv b.csv` tính độ đồng thuận người gán. |

## Còn phải làm thủ công (nhóm tự làm)
1. Gán nhãn đủ ít nhất 1.000 bình luận (data.csv hiện 264 câu), ghi rõ nguồn.
2. Chạy PhoBERT/ViSoBERT hoặc LLM API trên máy có mạng để có mô hình thứ hai "pretrained"; chèn kết quả vào báo cáo.
3. Viết phân tích lỗi (phủ định, mỉa mai, từ lóng, vừa khen vừa chê), ERD, User Flow.
4. Ghi rõ phần nào do AI sinh ra và dùng AI ở ít nhất 3 giai đoạn.

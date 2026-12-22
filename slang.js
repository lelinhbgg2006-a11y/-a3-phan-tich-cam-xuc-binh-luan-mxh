/* =========================================================
   TỪ ĐIỂN TỪ LÓNG & TREND CỦA PHẢN HỒI SINH VIÊN
   Cập nhật: 10/2026. Từ lóng đổi rất nhanh, hãy rà lại định kỳ.
   Định dạng: "từ=điểm|từ=điểm"  (điểm từ -4 đến +4)
   Đổi nội dung file này thì tăng LEXICON_VERSION trong server.js để CSDL cũ nạp lại.
   ========================================================= */
'use strict';

// Từ khen thường gặp trong phản hồi của sinh viên
const SLANG_POS =
  'xuất sắc=3|tuyệt vời=3|rất hay=3|truyền cảm hứng=3|nhiệt tình=2.5|tận tâm=2.5|dễ hiểu=2.5|chu đáo=2.5|tâm huyết=2.5|cuốn hút=2.5|sinh động=2.5|đáng học=2.5|bổ ích=2|hữu ích=2|thực tế=2|thân thiện=2|vui tính=2|thú vị=2|chi tiết=2|cụ thể=2|công bằng=2|đúng giờ=2|hỗ trợ tốt=2|đầy đủ=2|khoa học=2|hiện đại=2|thoáng mát=2|dễ tiếp thu=2|giỏi=2|rõ ràng=1.5|rộng rãi=1.5|thoải mái=1.5|sạch sẽ=1.5|hợp lý=1.5|yên tĩnh=1.5|qua môn=1.5|dễ thở=1.5|ổn áp=1.5|chill=1.5|nhanh=1.5|nhanh chóng=2|chuyên nghiệp=2|cẩn thận=1.5|' +
  'giảng hay=2.5|dạy hay=2.5|tận tình=2.5|hào hứng=2.5|lôi cuốn=2.5|đáng nhớ=2.5|hài lòng=2.5|gần gũi=2|cởi mở=2|kiên nhẫn=2|vui vẻ=2|hòa đồng=2|am hiểu=2|mạch lạc=2|trực quan=2|bài bản=2|thiết thực=2|cập nhật=2|linh hoạt=2|công tâm=2|khuyến khích=2|động viên=2|giải đáp nhanh=2|phản hồi nhanh=2|tiến bộ=2|mở rộng kiến thức=2|đúng trọng tâm=2|có ích=2|bổ trợ tốt=2|đúng tiến độ=1.5|vừa sức=1.5|dễ nhớ=1.5|dễ áp dụng=1.5|ngăn nắp=1.5|mát mẻ=1.5|ổn định=1.5|đủ ánh sáng=1.5|tiện nghi=1.5|' +
  'đáng học hỏi=2|dễ theo dõi=2|có hệ thống=2|logic=2|sát đề cương=2|chấm công bằng=2|hỗ trợ kịp thời=2|trả lời nhanh=2|giải thích kỹ=2|hướng dẫn kỹ=2|ví dụ hay=2|tương tác tốt=2|học được nhiều=2|nắm được kiến thức=2|tạo điều kiện=2|thư viện lớn=2|máy mạnh=2|wifi mạnh=2';

// Từ chê thường gặp trong phản hồi của sinh viên
const SLANG_NEG =
  'dạy dở=-3|quá tệ=-3|vô trách nhiệm=-3|khó chịu=-2.5|chán ngắt=-2.5|thiếu nhiệt tình=-2.5|thiếu trách nhiệm=-2.5|thiên vị=-2.5|xuống cấp=-2.5|quá tải=-2.5|rớt môn=-2.5|học lại=-2.5|khó hiểu=-2|nhàm chán=-2|buồn ngủ=-2|lan man=-2|sơ sài=-2|qua loa=-2|lỗi thời=-2|lạc hậu=-2|áp lực=-2|đuối=-2|nản=-2|ồn ào=-2|chật chội=-2|bất tiện=-2|nợ môn=-2|học vẹt=-2|đọc slide=-2|dài dòng=-1.5|đơn điệu=-1.5|nặng lý thuyết=-1.5|trễ giờ=-1.5|đến muộn=-1.5|dí deadline=-1.5|khó tiếp thu=-1.5|lag=-1.5|đơ=-1.5|đồ bỏ đi=-2.5|' +
  'bất công=-2.5|cáu gắt=-2.5|mắng sinh viên=-2.5|coi thường=-2.5|hời hợt=-2.5|vô bổ=-2.5|hỏng hóc=-2.5|trù dập=-2.5|khó tiếp cận=-2|rối rắm=-2|mơ hồ=-2|lộn xộn=-2|thiếu thực tế=-2|thiếu thực hành=-2|thiếu tài liệu=-2|nặng nề=-2|căng thẳng=-2|chán nản=-2|mất tập trung=-2|không kịp=-2|chấm khắt khe=-2|hay nghỉ dạy=-2|dạy bù liên tục=-2|mất điện=-2|mất mạng=-2|hư hỏng=-2|cũ kỹ=-2|nóng bức=-2|ngột ngạt=-2|khô khan=-1.5|lê thê=-1.5|trễ deadline=-1.5|nghỉ đột xuất=-1.5|đổi lịch=-1.5|chen chúc=-1.5|thiếu chỗ=-1.5|hơi khó=-1.5|đọc chép=-1.5|' +
  'khó theo dõi=-2|thiếu logic=-2|không rõ ràng=-2|chấm không công bằng=-2|trả điểm trễ=-2|giải thích sơ sài=-2|ít tương tác=-2|không hiểu gì=-2|học đối phó=-2|quá sức=-2|thi khó=-2|đề đánh đố=-2|hết chỗ=-2|máy yếu=-2|wifi yếu=-2|phòng nóng=-2|thiếu ghế=-2|mất trật tự=-2';

// Từ nhấn mạnh trong khẩu ngữ
const SLANG_INT =
  'dã man=1.6|kinh khủng=1.5|khủng khiếp=1.5|xỉu=1.4|phết=1.2|dữ dội=1.5|' +
  'cực=1.5|real=1.2|điên=1.4|tởm=1.4|vãi=1.5|vãi chưởng=1.6|vãi cả=1.5|thật sự=1.3|quá xá=1.5|ghê=1.3|' +
  'hết nấc=1.6|hết ý=1.5|ác=1.4';

// Từ phủ định trong khẩu ngữ
const SLANG_NOT = 'hổng|hong|đếch|đéo|ko có|chả có|đâu phải|không hề|chẳng hề|có đâu|làm gì có';

// Luật ngữ cảnh cho từ nhiều nghĩa. Định dạng: từ>ngữ cảnh 1,ngữ cảnh 2=điểm
// Từ nào đứng gần từ đó (cùng vế câu, cách tối đa 6 từ) thì quyết định điểm.
const SLANG_CTX =
  // Luật ngữ cảnh cho phản hồi sinh viên: từ nhiều nghĩa đổi điểm theo từ đi kèm
  'nặng>học phí,môn,bài tập,chương trình,lịch,khối lượng,kiến thức,áp lực,đề=-2|' +
  'khô>giảng,bài giảng,môn,lý thuyết,nội dung,slide,giáo trình,tiết học=-2|' +
  'nóng>phòng,phòng học,phòng máy,lớp,quạt,trời,giảng đường=-1.5|' +
  'cũ>máy,máy tính,phòng máy,giáo trình,tài liệu,slide,thiết bị,bàn ghế,máy chiếu=-1.5|' +
  'chậm>wifi,mạng,máy,máy tính,phản hồi,trả điểm,chấm bài=-2|' +
  'nhanh>giảng,dạy,nói,lướt,tốc độ=-1.5|' +
  'cao>học phí,yêu cầu,áp lực=-1.5|' +
  'cao>chất lượng,chuyên môn,nhiệt huyết=2|' +
  'sát>thực tế,đề cương,bài học,sinh viên=2|' +
  'nhiều>bài tập,deadline,lý thuyết,áp lực=-1.5|' +
  'nhiều>thực hành,kiến thức bổ ích,ví dụ,kinh nghiệm=1.5|' +
  'ít>thực hành,ví dụ,tương tác,tài liệu,máy=-1.5|' +
  'nhiều>hỗ trợ,hoạt động,cơ hội,tài liệu tham khảo,bài tập thực hành=1.5|' +
  'ít>hỗ trợ,hoạt động,cơ hội,thời gian,chỗ ngồi,ổ cắm=-1.5|' +
  'thiếu>máy,tài liệu,thiết bị,phòng,chỗ,ổ cắm,quạt,hướng dẫn,ví dụ=-2|' +
  'đầy đủ>máy,tài liệu,thiết bị,tiện nghi,kiến thức,slide=2|' +
  'mới>máy,thiết bị,phòng học,giáo trình,tài liệu,máy chiếu=1.5|' +
  'hỏng>máy,quạt,máy chiếu,điều hòa,micro,bàn ghế,thiết bị,đèn=-2|' +
  'yếu>wifi,mạng,máy,micro,loa,quạt,điều hòa=-2|' +
  'mạnh>wifi,mạng=1.5|' +
  'nhỏ>giọng,micro,loa,chữ,phòng=-1.5|' +
  'gấp>deadline,lịch,thời gian,đề=-1.5|' +
  'dài>đề,bài giảng,tiết học,buổi học,slide=-1.5|' +
  'thấp>điểm,chất lượng=-1.5|' +
  'thấp>học phí=1.5|' +
  'tăng>học phí=-1.5|' +
  'đúng>giờ,tiến độ,đề cương=1.5|' +
  'trễ>giờ,điểm,lịch,tiến độ=-1.5|' +
  'nhiệt tình>giảng viên,thầy,cô,trợ giảng=2.5|' +
  'khó>đề,môn,bài tập,đề thi=-1.5|' +
  'rõ>giảng,trình bày,hướng dẫn,yêu cầu,slide=1.5|' +
  'nhiệt>giảng viên,thầy,cô=2|' +
  'đông>lớp,phòng,sĩ số=-1.5|' +
  'rộng>phòng,thư viện,sân,lớp=1.5|' +
  'tối>phòng,đèn,ánh sáng=-1.5|' +
  'ồn>lớp,phòng,thư viện=-2|' +
  'sâu>kiến thức,chuyên môn,giảng=1.5|' +
  'mờ>máy chiếu,slide,chữ,bảng=-1.5|' +
  'lâu>chờ,phản hồi,trả điểm,đăng ký=-1.5|' +
  'dễ>đăng ký,tiếp cận,hỏi bài=1.5|' +
  'kịp>theo,tiến độ,bài=1|' +
  'đắt>học phí,giáo trình,căn tin,gửi xe=-2';

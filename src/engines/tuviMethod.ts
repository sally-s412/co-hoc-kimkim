export const TUVI_METHOD = {
  id: 'iztro',
  version: '2.6.5',
  adapterVersion: '1.1',
  label: 'Tử Vi Đẩu Số — engine iztro 2.6.5 (MIT), nhập ngày âm lịch Việt Nam',
  source: 'iztro — thư viện an sao Tử Vi mã nguồn mở (giấy phép MIT). Tứ Hoá, độ sáng sao theo dữ liệu của iztro.',
  conventions: [
    'Giờ Tý muộn (23:00–23:59): theo quy ước của iztro, lá số an theo ngày âm KẾ TIẾP (đổi ngày lúc đầu giờ Tý). Nếu là ngày cuối tháng/cuối năm, tháng hoặc năm cũng chuyển theo. Một số sách Tử Vi Việt Nam giữ nguyên ngày cũ cho giờ này — KimKim chưa hỗ trợ quy ước đó.',
    'KimKim kiểm tra ngày âm engine thực dùng phải khớp đúng ngày âm Việt Nam mong đợi (kể cả ngày kế tiếp cho giờ Tý muộn). Khi lịch Việt và lịch Trung Hoa lệch độ dài tháng, lá số bị từ chối thay vì hiển thị sai.',
    'Sinh tháng nhuận: nửa đầu tháng (ngày 1–15) tính như tháng chính, nửa sau (16 trở đi) tính sang tháng kế (tuỳ chọn fixLeap của iztro).',
    'Năm tuổi lấy theo năm âm lịch (đổi tại Tết), không theo Lập Xuân.',
  ],
}


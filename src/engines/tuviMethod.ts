export const TUVI_METHOD = {
  id: 'iztro',
  version: '2.6.5',
  label: 'Tử Vi Đẩu Số — engine iztro 2.6.5 (MIT), nhập ngày âm lịch Việt Nam',
  source: 'iztro — thư viện an sao Tử Vi mã nguồn mở (giấy phép MIT). Tứ Hoá, độ sáng sao theo dữ liệu của iztro.',
  conventions: [
    'Giờ Tý muộn (23:00–23:59) được tính sang ngày âm kế tiếp, theo quy ước đổi ngày lúc đầu giờ Tý.',
    'Sinh tháng nhuận: nửa đầu tháng (ngày 1–15) tính như tháng chính, nửa sau (16 trở đi) tính sang tháng kế (tuỳ chọn fixLeap của iztro).',
    'Năm tuổi lấy theo năm âm lịch (đổi tại Tết), không theo Lập Xuân.',
  ],
}


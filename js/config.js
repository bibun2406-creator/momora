// ===== CẤU HÌNH CỦA SHOP: nhóm chỉ cần sửa file này (xem HUONG-DAN.md) =====
window.MOMORA_CONFIG = {
  // Link "Ứng dụng web" sau khi triển khai Apps Script. Để trống = chế độ thử (đơn không được gửi đi).
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwxTUjIOc2CULfPa9mcGnuQlpRbRF6duiGjR4lM5TytK2uMKNNctxpqnUFGLMHoKkCJSg/exec',

  // Tài khoản nhận chuyển khoản. qrText: chữ đọc ra từ mã QR nhận tiền gốc (quét bằng Google Lens hoặc app quét QR
  // rồi sao chép nguyên văn). Web giữ nguyên mã này, chỉ thêm số tiền và mã đơn. Để trống = không hiện QR.
  // Đang dùng mã QR Quỹ MoMo của nhóm (tài khoản PSG2633511900000056).
  BANK: {
    qrText: '00020101021138630010A000000727013300069710250119PSG26335119000000560208QRIBFTTA53037045802VN62570335mp_183821544_45nreiian317aqvptizdqr0514MM_fund_detail63048C73',
    accountName: 'BUI THI BAO NGOC', // tên hiện cạnh mã QR
  },

  FACEBOOK_PAGE: 'momora.template', // phần cuối của link facebook.com/momora.template
  MAX_PHOTOS_PER_ITEM: 25, // số ảnh tối đa khách tải lên cho mỗi sản phẩm trong giỏ
};

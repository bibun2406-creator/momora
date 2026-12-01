// ===== CẤU HÌNH CỦA SHOP: nhóm chỉ cần sửa file này (xem HUONG-DAN.md) =====
window.MOMORA_CONFIG = {
  // Link "Ứng dụng web" sau khi triển khai Apps Script. Để trống = chế độ thử (đơn không được gửi đi).
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwxTUjIOc2CULfPa9mcGnuQlpRbRF6duiGjR4lM5TytK2uMKNNctxpqnUFGLMHoKkCJSg/exec',

  // Tài khoản nhận chuyển khoản. qrText: chữ đọc ra từ mã QR nhận tiền gốc (quét bằng Google Lens hoặc app quét QR
  // rồi sao chép nguyên văn). Web giữ nguyên mã này, chỉ thêm số tiền và mã đơn. Để trống = không hiện QR.
  // Đang dùng mã QR nhận tiền Vietcombank của nhóm (tài khoản 1061919110). Không dùng QR Quỹ MoMo:
  // app MoMo mở trang Góp quỹ nhưng bỏ qua số tiền và nội dung trong mã.
  BANK: {
    qrText: '00020101021138540010A00000072701240006970436011010619191100208QRIBFTTA53037045802VN63042F90',
    accountName: 'BUI THI BAO NGOC', // tên hiện cạnh mã QR
  },

  FACEBOOK_PAGE: 'momora.template', // phần cuối của link facebook.com/momora.template
  MAX_PHOTOS_PER_ITEM: 25, // số ảnh tối đa khách tải lên cho mỗi sản phẩm trong giỏ
};

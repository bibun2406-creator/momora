// ===== CẤU HÌNH CỦA SHOP: nhóm chỉ cần sửa file này (xem HUONG-DAN.md) =====
window.MOMORA_CONFIG = {
  // Link "Ứng dụng web" sau khi triển khai Apps Script. Để trống = chế độ thử (đơn không được gửi đi).
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwxTUjIOc2CULfPa9mcGnuQlpRbRF6duiGjR4lM5TytK2uMKNNctxpqnUFGLMHoKkCJSg/exec',

  // Tài khoản nhận chuyển khoản, dùng để tạo mã QR VietQR.
  // bankId: mã ngân hàng viết tắt theo VietQR, ví dụ 'VCB', 'MB', 'TCB', 'ACB', 'VPB', 'TPB'; hoặc mã số BIN, ví MoMo là '971025'.
  // Thông tin lấy từ mã QR Quỹ MoMo của nhóm (đọc mã QR ra: BIN 971025, tài khoản PSG...).
  BANK: {
    bankId: '971025',
    accountNo: 'PSG2633511900000056',
    accountName: 'BUI THI BAO NGOC', // viết HOA không dấu, ví dụ 'NGUYEN VAN A'
  },

  FACEBOOK_PAGE: 'momora.template', // phần cuối của link facebook.com/momora.template
  MAX_PHOTOS_PER_ITEM: 25, // số ảnh tối đa khách tải lên cho mỗi sản phẩm trong giỏ
};

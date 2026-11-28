// ===== CẤU HÌNH CỦA SHOP: nhóm chỉ cần sửa file này (xem HUONG-DAN.md) =====
window.MOMORA_CONFIG = {
  // Link "Ứng dụng web" sau khi triển khai Apps Script. Để trống = chế độ thử (đơn không được gửi đi).
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwxTUjIOc2CULfPa9mcGnuQlpRbRF6duiGjR4lM5TytK2uMKNNctxpqnUFGLMHoKkCJSg/exec',

  // Tài khoản nhận chuyển khoản, dùng để tạo mã QR VietQR.
  // bankId: mã ngân hàng viết tắt theo VietQR, ví dụ 'VCB', 'MB', 'TCB', 'ACB', 'VPB', 'TPB'.
  BANK: {
    bankId: '',
    accountNo: '',
    accountName: '', // viết HOA không dấu, ví dụ 'NGUYEN VAN A'
  },

  SHIPPING_FEE: 10000, // phí ship mỗi đơn (đồng)
  FACEBOOK_PAGE: 'momora.template', // phần cuối của link facebook.com/momora.template
  MAX_PHOTOS_PER_ITEM: 20, // số ảnh tối đa khách tải lên cho mỗi sản phẩm trong giỏ
};

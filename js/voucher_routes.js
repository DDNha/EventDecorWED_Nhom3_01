// js/voucher_routes.js
// Danh sách voucher + hàm tính giảm giá (dùng chung cho checkout_routes.js).
// Thêm/sửa mã giảm giá ở mảng VOUCHERS bên dưới.
const VOUCHERS = [
  { code: 'CUOI2026', type: 'percent', value: 10, maxDiscount: 3000000, label: 'Giảm 10% (tối đa 3.000.000 đ)' },
  { code: 'GIAM2TR', type: 'fixed', value: 2000000, label: 'Giảm 2.000.000 đ' },
];

function findVoucher(code) {
  const normalized = String(code || '').trim().toUpperCase();
  return VOUCHERS.find((v) => v.code === normalized) || null;
}

// Giảm trên tiền hàng (chưa gồm phí dịch vụ), không bao giờ vượt quá tiền hàng.
function calcDiscount(voucher, subtotal) {
  if (!voucher || !subtotal) return 0;
  let discount = voucher.type === 'fixed'
    ? voucher.value
    : Math.round((subtotal * voucher.value) / 100);
  if (voucher.type === 'percent' && voucher.maxDiscount) {
    discount = Math.min(discount, voucher.maxDiscount);
  }
  return Math.min(discount, subtotal);
}

module.exports = { VOUCHERS, findVoucher, calcDiscount };

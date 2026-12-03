import React, { useState } from "react";

const VOUCHERS = [
  { code: "CUOI2026", type: "percent", value: 10, maxDiscount: 3000000, label: "Giảm 10% (tối đa 3.000.000 đ)" },
  { code: "GIAM2TR", type: "fixed", value: 2000000, label: "Giảm 2.000.000 đ" },
];

export default function OrderSummaryWithVoucher({
                                                  subtotal = 25000000, // Tạm tính: 25.000.000 đ
                                                  onConfirmOrder,
                                                }) {
  const [codeInput, setCodeInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const serviceFee = Math.round(subtotal * 0.05); // Phí dịch vụ (5%): 1.250.000 đ

  const discount = (() => {
    if (!appliedVoucher) return 0;
    if (appliedVoucher.type === "fixed") return appliedVoucher.value;
    const raw = (subtotal * appliedVoucher.value) / 100;
    return appliedVoucher.maxDiscount ? Math.min(raw, appliedVoucher.maxDiscount) : raw;
  })();

  const total = Math.max(0, subtotal + serviceFee - discount);

  const handleApply = (rawCode = codeInput) => {
    const normalized = rawCode.trim().toUpperCase();
    setErrorMsg("");

    if (!normalized) {
      setErrorMsg("Vui lòng nhập mã voucher.");
      return;
    }

    const found = VOUCHERS.find((v) => v.code === normalized);
    if (!found) {
      setAppliedVoucher(null);
      setErrorMsg("Mã voucher không hợp lệ.");
      return;
    }

    setAppliedVoucher(found);
    setCodeInput(found.code);
  };

  const handleClear = () => {
    setAppliedVoucher(null);
    setCodeInput("");
    setErrorMsg("");
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-gray-900">Tóm tắt (1 dịch vụ)</h2>

      {/* Thông tin dịch vụ */}
      <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          <img
            src="/wedding-decor.jpg"
            alt="Trang trí tiệc cưới trọn gói"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-gray-900">
            Trang trí tiệc cưới trọn gói x1
          </div>
          <div className="text-xs text-gray-500">Đối tác: Á Châu Event</div>
        </div>
        <div className="text-sm font-medium text-gray-800">
          {subtotal.toLocaleString("vi-VN")} đ
        </div>
      </div>

      {/* Khu vực Add Voucher */}
      <div className="border-b border-gray-200 py-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700">Add voucher</span>
          {!appliedVoucher && (
            <div className="flex gap-1.5">
              {VOUCHERS.map((v) => (
                <button
                  key={v.code}
                  type="button"
                  onClick={() => handleApply(v.code)}
                  className="rounded border border-dashed border-pink-400 bg-pink-50 px-2 py-0.5 text-[11px] font-medium text-pink-600 hover:bg-pink-100"
                >
                  {v.code}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            disabled={!!appliedVoucher}
            placeholder="Nhập mã giảm giá"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm uppercase focus:border-pink-500 focus:outline-none disabled:bg-gray-100"
          />
          {!appliedVoucher ? (
            <button
              type="button"
              onClick={() => handleApply()}
              className="rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700"
            >
              Áp dụng
            </button>
          ) : (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Gỡ
            </button>
          )}
        </div>

        {errorMsg && <p className="mt-1.5 text-xs text-red-600">{errorMsg}</p>}
        {appliedVoucher && (
          <p className="mt-1.5 text-xs font-medium text-emerald-600">
            Đã áp dụng {appliedVoucher.code}: {appliedVoucher.label}
          </p>
        )}
      </div>

      {/* Bảng tính tiền */}
      <div className="space-y-2.5 py-4 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Tạm tính</span>
          <span>{subtotal.toLocaleString("vi-VN")} đ</span>
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Phí dịch vụ (5%)</span>
          <span>{serviceFee.toLocaleString("vi-VN")} đ</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between font-medium text-emerald-600">
            <span>Voucher ({appliedVoucher.code})</span>
            <span>-{discount.toLocaleString("vi-VN")} đ</span>
          </div>
        )}

        <div className="flex items-baseline justify-between pt-2">
          <span className="text-base font-bold text-gray-900">Tổng cộng</span>
          <span className="text-xl font-bold text-pink-600">
            {total.toLocaleString("vi-VN")} đ
          </span>
        </div>
      </div>

      {/* Nút Xác nhận & thanh toán */}
      <button
        type="button"
        onClick={() =>
          onConfirmOrder?.({
            voucherCode: appliedVoucher?.code || null,
            discount,
            total,
          })
        }
        className="w-full rounded-full bg-gradient-to-r from-pink-500 via-fuchsia-500 to-indigo-600 py-3 text-sm font-semibold text-white shadow hover:opacity-95"
      >
        Xác nhận & thanh toán
      </button>

      <div className="mt-3 text-center">
        <a href="/cart" className="text-xs text-blue-600 underline hover:text-blue-800">
          Quay lại giỏ hàng
        </a>
      </div>
    </div>
  );
}

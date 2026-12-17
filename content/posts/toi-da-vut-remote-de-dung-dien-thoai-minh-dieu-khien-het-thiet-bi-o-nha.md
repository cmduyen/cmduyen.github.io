+++
title = "Mình thay toàn bộ remote bằng điện thoại"
date = 2026-12-17
description = "Cách mình học cơ chế của Flipper Zero: tự làm app ir-scanner dò mã hồng ngoại rồi đưa vào app home điều khiển quạt, đèn, tủ sấy và máy lạnh — kèm bộ mã đầy đủ."
[taxonomies]
tags = ["android", "automation", "minimalism", "hardware"]
+++
Trong phòng mình có 4 món đồ dùng điều khiển hồng ngoại (IR): **quạt Senko B4** (đã độ mạch `SKQ FAN-02`), **đèn YX-428A**, **tủ sấy HOKU** và **máy lạnh Sumikura**. Mỗi món một cái remote, rất hay thất lạc và hết pin lắt nhắt.

Thay vì cài các app "Universal Remote" trên mạng đầy quảng cáo và thường thiếu mã cho mấy mạch độ nội địa, mình làm theo cơ chế của **[Flipper Zero](https://flipperzero.one/)**: tự quét lấy mã gốc từ remote thật rồi đóng gói thành một app Android tối giản dùng riêng (`home.apk`) — không Wi-Fi, không tài khoản cloud và mở lên là bấm ngay.

---

## 1. Cơ chế học từ Flipper Zero: Quét mã bằng `ir-scanner`

[Flipper Zero](https://flipperzero.one/) điều khiển được mọi thiết bị hồng ngoại nhờ một quy trình rất đơn giản: **thu lại tín hiệu từ remote gốc → giải mã ra giao thức & cặp số (Address + Command) → phát lại y hệt qua đèn hồng ngoại 38 kHz**.

Để làm được điều này trên điện thoại Android (các dòng có mắt phát hồng ngoại IR Blaster như Xiaomi/Redmi), mình tách thành 2 app nhỏ:

1. **`ir-scanner` (App dò mã):** Mình bấm từng nút trên remote gốc hướng vào mắt thu hồng ngoại để ghi lại chuỗi xung, từ đó tách ra đúng **giao thức** (như `NEC` hay `Kelon48`), **địa chỉ thiết bị (`ADDR`)** và **mã nút bấm (`CMD`)**.
2. **`home` (`home.apk` — App điều khiển):** Lấy toàn bộ mã đã giải được gắn vào giao diện nút bấm gọn gàng. Khi bạn bấm một nút trên màn hình, app gọi thẳng `ConsumerIrManager` của Android để phát sóng mang **38 kHz** ra thiết bị.

---

## 2. Bộ mã hồng ngoại thực tế (dùng lại được ngay)

Dưới đây là toàn bộ bộ mã mình đã quét bằng `ir-scanner` và đang chạy ổn định hàng ngày trên app `home`. Nếu bạn dùng chung thiết bị hoặc muốn tự vibe-code app tương tự, có thể chép thẳng vào dùng luôn:

### 1) Quạt Senko B4 (độ mạch SKQ FAN-02)
*(Xem cách mình thay vỏ và lắp mạch điều khiển cho quạt cũ [tại đây](/posts/tu-sua-quat-cu-dieu-khien-bang-dien-thoai/).)*
* **Giao thức:** `NEC` (38 kHz) · **Address (`ADDR`):** `0x80`

| Chức năng | Address | Command (`CMD`) | Ghi chú |
| :--- | :---: | :---: | :--- |
| **Bật / Đổi tốc độ** | `0x80` | `0x01` | Mở quạt & chuyển số 1 → 2 → 3 |
| **Gió tự nhiên** | `0x80` | `0x03` | Chế độ gió thoảng |
| **Tắt quạt** | `0x80` | `0x05` | Tắt hẳn quạt |
| **Hẹn giờ / Phụ** | `0x80` | `0x1A` | Phím phụ đã quét |
| **Tắt (mã phụ)** | `0x80` | `0x1E` | Mã tắt phụ dự phòng |

### 2) Đèn YX-428A
* **Giao thức:** `NEC` (38 kHz) · **Address (`ADDR`):** `0x01`

| Chức năng | Address | Command (`CMD`) |
| :--- | :---: | :---: |
| **Bật đèn** | `0x01` | `0x01` |
| **Tắt đèn** | `0x01` | `0x02` |
| **Hẹn giờ 5 phút** | `0x01` | `0x07` |
| **Hẹn giờ 15 phút** | `0x01` | `0x03` |
| **Hẹn giờ 30 phút** | `0x01` | `0x05` |
| **Hẹn giờ 60 phút** | `0x01` | `0x06` |
| **Hẹn giờ 120 phút** | `0x01` | `0x08` |

### 3) Tủ sấy HOKU
* **Giao thức:** `NEC` (38 kHz) · **Address (`ADDR`):** `0x01`

| Chức năng | Address | Command (`CMD`) |
| :--- | :---: | :---: |
| **Bật / Tắt tủ sấy** | `0x01` | `0x45` |
| **Tăng / Giảm thời gian sấy** | `0x01` | `0x47` / `0x09` |
| **Tăng / Giảm tốc độ gió** | `0x01` | `0x07` / `0x0C` |
| **Tia UV / ION / Loop** | `0x01` | `0x4A` / `0x5E` / `0x42` |

### 4) Máy lạnh Sumikura
Khác với quạt và đèn dùng mã đơn lẻ, máy lạnh gửi **trọn bộ trạng thái mỗi lần bấm** (nhiệt độ, chế độ, tốc độ gió cùng lúc):
* **Giao thức:** `Kelon48` (48-bit / 6 byte, 38 kHz — header `9000µs / 4600µs`, bit `0 = 560/600µs`, bit `1 = 560/1680µs`).
* **Prefix cố định:** `Byte 0 = 0x83`, `Byte 1 = 0x06`.
* **Dải nhiệt độ:** `18°C – 32°C` (`tempOffset = tempC - 18`).
* **Chế độ (`mode`):** `0 = HEAT`, `1 = SMART`, `2 = COOL`, `3 = DRY`, `4 = FAN`.
* **Tốc độ quạt (`fanSpeed`):** `0 = AUTO`, `1 = MIN`, `2 = MED`, `3 = MAX` (`rawFan = fanSpeed == 0 ? 0 : 4 - fanSpeed`).
* **4 byte còn lại:**
  * `Byte 2`: `(rawFan & 0x03) | (powerToggle ? 0x04 : 0) | (sleep ? 0x08 : 0) | (swingToggle ? 0x80 : 0)`
  * `Byte 3`: `(mode & 0x07) | (timerEnabled ? 0x08 : 0) | ((tempOffset & 0x0F) << 4)`
  * `Byte 4`: `(timerHalfHour & 0x01) | ((timerHours & 0x3F) << 1) | (smart ? 0x80 : 0)`
  * `Byte 5`: `superCool ? 0x90 : 0x00`

---

## Được gì và mất gì?

* **Được:** Mở điện thoại lên là bấm ngay dưới 1 giây, gom toàn bộ 4 thiết bị vào 1 màn hình duy nhất, 0 quảng cáo, 0 phụ thuộc mạng Wi-Fi hay server bên ngoài.
* **Mất:**
  * Điện thoại của bạn bắt buộc phải có mắt phát hồng ngoại (IR Blaster).
  * Hồng ngoại là sóng một chiều, bạn cần hướng nhẹ điện thoại về phía thiết bị và không xem được trạng thái đang bật hay tắt nếu không ở trong phòng.
  * Mỗi lần mua thiết bị mới bạn phải quét lại mã một lần bằng `ir-scanner` rồi thêm vào `home`.

> [!TIP]
> **Muốn độ mạch từ xa cho quạt cơ cũ ở nhà?**
>
> Nếu quạt nhà bạn vẫn là quạt bấm nút cơ truyền thống, bạn có thể xem hướng dẫn tự thay vỏ, thay tụ và đấu mạch điều khiển từ xa (kèm sơ đồ đi dây chi tiết) **[tại đây](/posts/tu-sua-quat-cu-dieu-khien-bang-dien-thoai/)**.

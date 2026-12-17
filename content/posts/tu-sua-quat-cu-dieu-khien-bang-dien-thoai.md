+++
title = "Cách mình tự sửa quạt ngu thành quạt khôn"
date = 2026-12-17
description = "Hướng dẫn chi tiết 4 bước tự sửa quạt cũ (Senko DTS1607, B4) và biến thành quạt thông minh: thay vỏ gãy, chọn tụ, đấu mạch từ xa và điều khiển bằng điện thoại."
[taxonomies]
tags = ["diy", "hardware", "minimalism", "automation"]
+++
Ở nhà có mấy chiếc quạt cũ dùng lâu năm bị giòn nhựa, gãy cổ, chạy yếu hoặc chỉ bấm số cơ bất tiện. Thay vì bỏ mua quạt mới, mình tự đặt linh kiện về sửa từng phần, lắp thêm **mạch điều khiển từ xa** và tự vibe-code một chiếc app Android lấy ý tưởng từ [Flipper Zero](https://flipperzero.one/) để **điều khiển quạt thẳng bằng điện thoại có mắt phát hồng ngoại (IR)**.

> **An toàn điện:** Luôn **rút phích cắm 220V** khỏi ổ điện trước khi tháo lồng, mở bầu quạt hay chạm vào dây điện.

---

## 1. Thay vỏ, cổ quạt bị hỏng gãy

Quạt dùng vài năm phần nhựa cổ và bầu quạt rất dễ giòn gãy. Bạn vặn núm giữ cánh (chú ý ren ngược), tháo lồng trước/sau và mở ốc bầu quạt phía sau; tiện tay lau sạch bụi ở trục motor và châm vài giọt dầu máy nếu trục khô.

Tùy dòng quạt ở nhà, bạn chọn đúng bộ vỏ tương ứng:

* **Với quạt Senko DTS1607 (hoặc dòng lỡ/đứng tương tự):**
  * [Cổ quạt nhựa Senko chính hãng](https://shopee.vn/C%E1%BB%95-qu%E1%BA%A1t-b%C3%A0n-qu%E1%BA%A1t-l%E1%BB%A1-nh%E1%BB%B1a-Senko-Ch%C3%ADnh-H%C3%A3ng-M%E1%BB%9Bi-100-.(-L%C6%B0u-%C3%9D-C%E1%BB%95-kh%C3%B4ng-c%C3%B3-l%C3%B2-xo-v%C3%A0-s%C6%A1-mi-nh%E1%BB%B1a)-i.428946498.27221207076) *(nhớ giữ lại lò xo và sơ mi nhựa từ cổ cũ để lắp sang, tránh bị lỏng khi gật gù)*.
  * [Thân cổ quạt Senko (DTS1607 / LTS1636 / DTS1609...)](https://shopee.vn/-M%E1%BB%9AI-2026-Th%C3%A2n-C%E1%BB%95-Qu%E1%BA%A1t-Ch%C3%ADnh-H%C3%A3ng-SenKo-thay-cho-qu%E1%BA%A1t-LTS1636-LTS1632-DTS1607-DTS1609-LTS1631-DTS1603-i.428946498.26610390374)
  * [Bộ mặt nạ và bầu quạt Senko](https://shopee.vn/-HO%E1%BA%A2-T%E1%BB%90C-Ph%E1%BB%A5-Ki%E1%BB%87n-Senko-m%C3%A3-qu%E1%BA%A1t-LTS1636-TC16-DTS1607-TC1622-i.1731448667.45955072742)
* **Với quạt B4 phổ thông:**
  * [Thân quạt, cổ quạt B4 thay cho các loại quạt đứng](https://shopee.vn/TH%C3%82N-QU%E1%BA%A0T-C%E1%BB%94-QU%E1%BA%A0T-B4-(THAY-TH%E1%BA%BE-T%E1%BA%A4T-C%E1%BA%A2-LO%E1%BA%A0I-QU%E1%BA%A0T-%C4%90%E1%BB%A8NG)-i.112485322.13878042133)
  * [Bộ gáo quạt, nắp chụp sau mặt nạ B4/B5 (Điện Việt)](https://shopee.vn/B%E1%BB%99-g%C3%A1o-qu%E1%BA%A1t-n%E1%BA%AFp-ch%E1%BB%A5p-sau-qu%E1%BA%A1t-B4-B5-m%C3%A0u-%C4%90EN-(-m%E1%BA%B7t-n%E1%BA%A1-g%C3%A1o-)-lo%E1%BA%A1i-1-%C4%90i%E1%BB%87n-Vi%E1%BB%87t-i.70103214.2272726151)
  * [Vòng quạt dùng cho quạt B4/B5 loại tốt (Điện Việt)](https://shopee.vn/V%C3%B2ng-qu%E1%BA%A1t-d%C3%B9ng-cho-qu%E1%BA%A1t-B4-B5-lo%E1%BA%A1i-t%E1%BB%91t-%C4%90i%E1%BB%87n-Vi%E1%BB%87t-i.70103214.2716902873)

*(Mẹo: Khoan vặn ốc đóng bầu quạt vội để còn làm tiếp bước thay tụ và lắp mạch ở dưới.)*

---

## 2. Sửa quạt quay chậm bằng cách thay tụ

Nếu bạn **lấy tay quay thử cánh thấy rất trơn** (không bị kẹt trục), nhưng khi cắm điện quạt lại **quay yếu, khởi động chậm hoặc phải lấy tay đẩy mới quay**, thì 90% là do **tụ quạt đã bị giảm dung lượng**.

### Cách chọn thông số tụ phù hợp
Bạn nhìn trực tiếp vào thông số in trên cục tụ vuông màu đen gắn ở phía sau motor (hoặc dưới hộp số) để chọn đúng trị số **`uF` (microfarad)**:

| Loại quạt phổ biến | Trị số tụ phù hợp | Ghi chú |
| :--- | :---: | :--- |
| Quạt bàn nhỏ, quạt tản | **1.2 uF** | Đúng công suất motor nhỏ |
| Quạt lỡ, quạt đứng B4 thông dụng | **1.5 uF – 1.8 uF** | Phổ biến nhất trên quạt Senko, Asia, B4 |
| Quạt đứng lớn, quạt B5 / công suất cao | **2.0 uF** | Không lắp tụ quá lớn cho quạt nhỏ vì dễ gây nóng cuộn dây |

* **Linh kiện & đồ nối dây dùng cho bước này:**
  * [Tụ quạt Senko chính hãng (1.2uF / 1.5uF / 1.8uF / 2.0uF)](https://shopee.vn/-M%E1%BB%9AI-2026-CH%C3%8DNH-H%C3%83NG-SENKO-T%E1%BB%A4-QU%E1%BA%A0T-WE-BM-1.2uf-1.8uf-1.5uf-2.0uf-i.428946498.29859486659)
  * [Kìm tuốt dây điện Deli EDL2607](https://shopee.vn/K%C3%ACm-Tu%E1%BB%91t-D%C3%A2y-%C4%90i%E1%BB%87n-Deli-0-6-2-6mm-EDL2607-i.1394065825.52169347953)
  * [Kẹp nối dây CH2 đôi chống cháy nổ](https://shopee.vn/K%E1%BA%B9p-n%E1%BB%91i-d%C3%A2y-CH2-%C4%91%C3%B4i-an-to%C3%A0n-ch%E1%BB%91ng-chay-n%E1%BB%95-hi%E1%BB%87u-qu%E1%BA%A3-i.1899844589.44865574445)

Tụ quạt là tụ không phân cực nên **hai đầu dây đấu chiều nào cũng được**. Bạn cắt bỏ tụ cũ, tuốt dây bằng kìm Deli rồi kẹp thẳng vào kẹp CH2 là chắc chắn, khỏi cần hàn thiếc hay quấn băng keo điện.

---

## 3. Nâng cấp sang mạch điều khiển từ xa

Để bấm tắt/bật và hẹn giờ từ xa, bạn chọn 1 trong 2 loại mạch dưới đây (đều gắn vừa hầu hết các loại quạt đứng/lỡ):

* [Mạch loại tốt (túp năng Đài Loan, có giá đỡ sắt)](https://shopee.vn/-HCM-B%E1%BA%A3nTi%E1%BA%BFngAnh-B%E1%BB%99-M%E1%BA%A1ch-%C4%90i%E1%BB%81u-Khi%E1%BB%83n-Qu%E1%BA%A1t-T%E1%BB%AB-Xa-(LO%E1%BA%A0I-1)-T%C3%BAp-N%C4%83ng-%C4%90%C3%A0i-Loan-Gi%C3%A1-%C4%91%E1%BB%A1-s%E1%BA%AFt-i.44783322.1764829423) — bền, có sẵn giá đỡ bắt cố định.
* [Mạch loại thường (Invertech IC 14 chân, có cầu chì bảo vệ)](https://shopee.vn/M%E1%BA%A1ch-qu%E1%BA%A1t-%C4%91i%E1%BB%81u-khi%E1%BB%83n-t%E1%BB%AB-xa-LO%E1%BA%A0I-T%E1%BB%90T-CH%C3%8DNH-H%C3%83NG-INVERTECH-IC-TO-14-CH%C3%82N-C%C3%93-C%E1%BA%A6U-CH%C3%8C-B%E1%BA%A2O-V%E1%BB%86-cong-tac-dieu-khien-tu-xa-i.550950194.21564478470) — gọn, giá rẻ, có cầu chì chống chập.

Tháo bỏ nút bấm số cơ cũ, sau đó đấu dây motor và dây nguồn vào mạch theo đúng sơ đồ `SKQ-FS-D-1` dưới đây:

![Sơ đồ đấu dây mạch điều khiển quạt SKQ-FS-D-1](/images/tu-sua-quat-cu-dieu-khien-bang-dien-thoai/so-do-dau-day-mach-quat-skq-fs-d-1.webp)

### Cách đi dây từng khối
* **Khối Nguồn & Chung (`N`, `COM`, `L`):**
  * **`N` và `L`:** Đấu với **2 dây nguồn 220V** (trên ảnh là dây **Nâu** và **Xanh dương**).
  * **`COM`:** Đấu với **dây chung của motor quạt** (thường là dây **Xám**).
* **Khối Tốc Độ (`SW`, `1`, `2`, `3`):**
  * **`SW` (chân túp năng điện):** Nếu quạt nhà bạn dùng túp năng cơ (nút rút phía sau bầu quạt) thì **bỏ trống, không lắp gì cả**.
  * **3 dây số (`1`, `2`, `3`):** Lắp lần lượt dây **Trắng** (số 3 - mạnh hoặc theo thứ tự công suất trên ảnh là chân `1`), **Vàng** (số 2 - vừa) và **Xanh lá** (số 1 - chậm) vào các cổng `1`, `2`, `3`.
* **Mắt nhận hồng ngoại:** Luồn dây mắt nhận ra lỗ tròn nhỏ ở mặt nạ vỏ quạt để nhận tín hiệu từ xa cho nhạy, rồi siết lại ốc bầu quạt.

*(Mẹo: Màu dây giữa các hãng quạt có thể khác nhau; trước khi cắt dây ở hộp số cũ, bạn chụp lại 1 tấm ảnh xem dây nào nối vào dây nguồn chung và dây nào vào 3 nút số 1-2-3 là không bao giờ nhầm.)*

---

## 4. Thay remote bằng app trên điện thoại

Mạch mới mua về luôn có kèm một chiếc remote nhỏ, nhưng để không phải đi tìm remote mỗi tối, mình làm theo ý tưởng của **[Flipper Zero](https://flipperzero.one/)**: dùng chính điện thoại có cổng hồng ngoại (IR Blaster — thường có trên các máy Xiaomi/Redmi) làm điều khiển duy nhất.

1. **Quét mã từ remote đi kèm:** Mình tự vibe-code một app Android nhỏ (`ir-scanner`) để đọc chính xác mã lệnh chuẩn **NEC 38 kHz** của từng nút trên remote quạt (Bật/đổi số, Gió tự nhiên, Tắt quạt).
2. **Đóng gói vào app điều khiển riêng:** Đưa các mã đã quét vào app `home-ir-remote` chỉ có đúng vài nút bấm to rõ trên một màn hình — mở máy lên là bấm ngay, không quảng cáo, không cần Wi-Fi.

> [!TIP]
> **Xem chi tiết app tự viết & bảng mã hồng ngoại của quạt Senko B4**
>
> Mình đã ghi lại đầy đủ bảng mã Address/Command (`0x80`) và cách app hoạt động ở bài **[Vứt hết remote để dùng điện thoại điều khiển đồ trong nhà](/posts/toi-da-vut-remote-de-dung-dien-thoai-minh-dieu-khien-het-thiet-bi-o-nha/)**.

---

## Được gì và mất gì?

* **Được:** Tận dụng lại được quạt cũ bền chắc, chạy êm như mới với chi phí rất rẻ; bấm bật/tắt, đổi số và hẹn giờ ngay trên điện thoại.
* **Mất:** Tốn khoảng 30–60 phút tự tháo lắp và dò dây lần đầu; để bỏ hẳn remote vật lý thì điện thoại của bạn bắt buộc phải có cổng hồng ngoại (IR).

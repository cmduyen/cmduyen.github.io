+++
title = "Cách mình tạo blog tối giản như cmduyeen.tech"
date = 2026-12-16
description = "Hướng dẫn từng bước dựng blog gọn nhẹ với Serein Theme, tự động đổi sáng tối, chạy miễn phí và không tốn công bảo trì."
[taxonomies]
tags = ["blog", "zola", "minimalism", "cloudflare"]
+++
Mình dựng blog này bằng **[Zola](https://www.getzola.org/)** (một phần mềm tạo web tĩnh cực nhẹ) và đưa lên mạng miễn phí qua **[Cloudflare Pages](https://pages.cloudflare.com/)**. Toàn bộ giao diện tự đổi sáng/tối theo máy của bạn, không tải font ngoài, không cần cài thêm phần mềm nặng nề và mở trang gần như ngay lập tức. *(Xem thêm [vì sao mình chọn Zola](/posts/vi-sao-dung-zola/).)*

---

## 1. Cài Zola trong 1 phút

Trước đây mình dùng [Jekyll](https://jekyllrb.com/) nhưng mỗi lần muốn chạy thử trên Windows lại phải cài thêm cả bộ Ruby khá rườm rà. Với [Zola](https://www.getzola.org/), bạn chỉ cần cài đúng một file chạy là xong, không cần Node hay Ruby gì cả.

Trên Windows, bạn mở PowerShell và gõ:

```powershell
winget install --id getzola.zola --exact
```

**Được gì và mất gì:**
* **Được:** Tạo web xong trong tích tắc (~0.1 giây), gần như không bao giờ hỏng vặt, vài năm sau mở lại vẫn chạy bình thường.
* **Mất:** Không có nhiều tiện ích có sẵn như WordPress. Nếu bạn cần khung bình luận phức tạp hay trang quản trị rườm rà, [Zola](https://www.getzola.org/) sẽ không hợp; nhưng nếu bạn chỉ muốn viết và đọc cho thoáng mắt, sự đơn giản này lại rất sướng.

---

## 2. Cấu trúc thư mục gọn nhẹ

Toàn bộ blog của mình chỉ nằm gọn trong 3 thư mục chính:

```text
blog/
├── config.toml            # Tên blog, mô tả, thông tin tác giả
├── content/
│   ├── _index.md          # Trang chủ
│   └── posts/             # Toàn bộ bài viết
├── templates/
│   └── base.html          # Khung giao diện chung + phần màu sắc CSS
└── static/
    └── _headers           # Cấu hình bảo mật khi đưa lên mạng
```

---

## 3. Giao diện Serein Theme: tự đổi Sáng/Tối & tìm kiếm nhanh

Giao diện bạn đang thấy là **[Serein Theme](https://github.com/cmduyen)** <!-- TODO: thay bằng link repo Serein Theme khi publish --> do mình tự thiết kế theo hướng tối giản hết mức (toàn bộ CSS gộp thẳng vào `templates/base.html` để trang mở ra ngay, không phải chờ tải file rời):

* **Khung đọc vừa mắt (`76ch`):** Chữ không bị kéo dài hết màn hình, đọc lâu đỡ mỏi mắt.
* **Dùng luôn chữ có sẵn trên máy:** Bạn mở máy nào lên là dùng phông chữ đẹp sẵn của máy đó, không phải chờ tải thêm chữ từ bên ngoài.
* **Bảng màu Serein tự đổi Sáng/Tối:** Không cần viết thêm code lưu lựa chọn phức tạp, chỉ dùng vài dòng CSS cơ bản là trang web tự đổi màu theo cài đặt máy của bạn:

```css
:root {
  --bg: #F6F4F0;
  --fg: #302D2A;
  --accent: #9E525E;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #191817;
    --fg: #DDD8CE;
    --accent: #D99CA5;
  }
}
```

* **Tìm kiếm bằng phím `/`:** Mình bật sẵn mục tìm kiếm gọn nhẹ trong `config.toml`. Dữ liệu tìm kiếm chỉ được tải khi bạn bấm nút kính lúp hoặc gõ phím `/`, nên lúc đọc bài bình thường trang web vẫn nhẹ hết mức.

---

## 4. Đưa blog lên mạng miễn phí

Bạn đẩy thư mục blog lên [GitHub](https://github.com/), sau đó kết nối với **[Cloudflare Pages](https://pages.cloudflare.com/)** (miễn phí hoàn toàn, tự cấp khóa bảo mật HTTPS và gắn được tên miền riêng) với 3 dòng cài đặt:

* **Lệnh build:** `zola build`
* **Thư mục xuất ra:** `public`
* **Biến môi trường:** `ZOLA_VERSION` = `0.23.6`

Từ đó về sau, mỗi lần bạn sửa bài và đẩy lên [GitHub](https://github.com/), khoảng 10 giây sau blog tự động cập nhật phiên bản mới.

> [!TIP]
> **Viết và quản lý bài viết siêu nhanh từ Terminal**
>
> Dựng xong blog rồi, làm sao để chỉ cần gõ 1–2 lệnh trong Terminal là mở ngay bài nháp bằng [Neovim](https://neovim.io/), tự chèn ảnh và xuất bản thẳng lên web mà không phải bấm chuột rườm rà?
>
> Bạn xem toàn bộ cách mình thiết lập và quản lý kho bài viết bằng [Neovim](https://neovim.io/) trên Terminal **[tại đây](/posts/viet-blog-bang-neovim-tren-terminal/)**.

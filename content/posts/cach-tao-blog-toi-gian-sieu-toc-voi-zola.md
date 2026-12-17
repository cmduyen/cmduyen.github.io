+++
title = "Cách mình build blog cá nhân cmduyeen.tech siêu tối giản."
date = 2026-12-16
description = "Hướng dẫn dựng blog tĩnh 1 cột 76ch, CSS nội tuyến, tự động sáng/tối theo hệ thống, build dưới 150ms và host miễn phí trên Cloudflare Pages."
+++
**Tóm tắt:** 
Blog này được dựng bằng **Zola** (viết bằng Rust, một file thực thi duy nhất), nhúng toàn bộ CSS nội tuyến, dùng phông chữ hệ thống, tự động theo chế độ sáng/tối của máy và triển khai miễn phí trên **Cloudflare Pages**. Thời gian build toàn trang chỉ khoảng **90–140 ms**, tốc độ tải gần như tức thì và có **0 request CSS/font ngoài**. *(Xem thêm [vì sao mình chọn Zola](/posts/vi-sao-dung-zola/).)*

---

## 1. Vì sao chọn Zola thay vì Jekyll hay framework JS?

Trước đây mình dùng [Jekyll](https://jekyllrb.com/) và [Hugo](https://gohugo.io/) để build blog cá nhân nhưng cảm thấy vẫn chưa ưng ý về vấn đề tốc độ tải trang và các sử dụng phưc tạp hóa của chúng.

Nhưng sau khi chuyển sang [Zola](https://www.getzola.org/) mình đã giải quyết triệt để chuyện đó:

- **1 file duy nhất:** Cài xong là chạy (`zola build` / `zola serve`), không cần `node_modules`, không cần Ruby hay Python.
- **Tốc độ build tính bằng mili-giây:** Toàn bộ trang + RSS + Sitemap + Search index build xong trong khoảng 26 ms.
- **Tích hợp sẵn mọi thứ cơ bản:** Phân loại thẻ (`tags`), RSS feed, minify HTML và xuất chỉ mục tìm kiếm JSON.

**Trade-offs (được gì / mất gì):**

- *Được:* Tốc độ build và tốc độ tải gần như chạm trần, bảo trì bằng 0, 5 năm sau mở lại vẫn build bình thường.
- *Mất:* Không có hệ sinh thái plugin đồ sộ như Astro/Next.js. Nếu bạn cần nhiều widget tương tác phức tạp (comment realtime, dashboard nhúng), Astro sẽ hợp hơn. Với blog thuần đọc và viết, sự thiếu vắng đó lại là lợi thế.

---

## 2. Cấu trúc thư mục tối giản

Toàn bộ blog chỉ cần 3 thư mục chính:

```text
blog/
├── config.toml            # Cấu hình chung, RSS, tags, search index
├── content/
│   ├── _index.md          # Trang chủ
│   ├── about.md           # Trang giới thiệu
│   ├── posts/             # Bài viết chuyên sâu (Deep Dives)
│   └── notes/             # Ghi chú ngắn (TIL / Notes)
├── templates/
│   ├── base.html          # Khung chung + toàn bộ CSS nội tuyến + hộp tìm kiếm
│   ├── index.html         # Hiển thị 2 nhóm: Bài viết & Ghi chú
│   ├── section.html       # Danh sách bài trong từng mục
│   └── page.html          # Trang đọc bài
└── static/
    ├── _headers           # Header bảo mật & cache cho Cloudflare Pages
    └── _redirects         # Quy tắc chuyển hướng 301 khi đổi tên miền
```

Tách nội dung thành **Bài viết** (phân tích kỹ, dài) và **Ghi chú** (mẹo nhỏ, cấu hình ngắn học được trong ngày) giúp bạn giữ thói quen viết đều mà không bị áp lực bài nào cũng phải dài.

---

## 3. Thiết kế 1 cột ưu tiên việc đọc & tự động Sáng/Tối

Thay vì tải file CSS rời hay Google Fonts (gây chặn hiển thị lúc mới mở trang), toàn bộ CSS được đặt thẳng trong thẻ `<style>` của `templates/base.html`:

- **Chiều rộng đọc `76ch`:** Nằm trong khoảng đọc thoải mái của mắt để không bị mỏi khi quét ngang dòng, đủ thoáng cho bảng so sánh và khối code.
- **Phông chữ ưu tiên máy cục bộ:** Dùng `"OpenMono Nerd", "OpenMono"` kèm fallback tròn hệ thống (`ui-rounded`, `Segoe UI Variable`, `system-ui`) → tải 0 KB font ngoài.
- **Tự động Sáng/Tối thuần CSS:** Không cần nút bấm chuyển theme hay script đọc `localStorage`, chỉ dùng:

```css
:root {
  --bg: #F6F4F0;
  --fg: #34312E;
  --accent: #9E525E;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #191817;
    --fg: #D8D3C9;
    --accent: #D99CA5;
  }
}
```

Trình duyệt tự khớp 100% với giao diện sáng/tối của máy người đọc ngay từ khung hình đầu tiên, không bao giờ bị chớp sáng lúc tải trang.

---

## 4. Tìm kiếm nhanh không cần thư viện ngoài

Trong `config.toml`, bật xuất chỉ mục tìm kiếm dạng JSON gọn nhẹ (chỉ lấy tiêu đề, mô tả và đường dẫn, không nhồi toàn văn để file luôn nhỏ):

```toml
build_search_index = true

[search]
include_title = true
include_description = true
include_path = true
include_content = false
index_format = "fuse_json"
```

Trên giao diện, mình dùng thẻ `<dialog>` có sẵn của HTML5 kết hợp khoảng 25 dòng JavaScript thuần. File `search_index.vi.json` **chỉ được tải khi người dùng bấm nút kính lúp hoặc gõ phím `/`** — nghĩa là lúc đọc bài bình thường, trình duyệt không tốn thêm bất kỳ byte dữ liệu nào.

---

## 5. Cài đặt local và triển khai lên Cloudflare Pages

Trên Windows, cài Zola bằng đúng 1 lệnh:

```powershell
winget install --id getzola.zola --exact
```

Xem thử trực tiếp trên máy (tự reload khi lưu file):

```powershell
zola serve
```

Để đưa lên mạng miễn phí với tốc độ truy cập cao tại Việt Nam, đẩy repo lên GitHub rồi kết nối với **Cloudflare Pages** (băng thông không giới hạn, hỗ trợ tên miền riêng miễn phí và redirect 301 qua file `static/_redirects`):

- **Build command:** `zola build`
- **Build output directory:** `public`
- **Environment variable:** `ZOLA_VERSION` = `0.23.6`

---

## 6. Tự động hóa quy trình viết

Mình viết toàn bộ bản nháp bằng [Markdown](https://en.wikipedia.org/wiki/Markdown) trong [Neovim](https://neovim.io/) ở Windows Terminal của mình, sau đó chạy đúng 1 lệnh `pub <tên-bài>` trong PowerShell. Script tự chuyển frontmatter YAML sang TOML của Zola, chép ảnh đính kèm vào `static/images/`, chạy `zola build` để kiểm tra không có lỗi rồi mới commit và push lên GitHub.

Ít thành phần nhất có thể, ít bước nhất có thể — để phần năng lượng còn lại dành trọn cho việc viết. Nếu bạn cũng muốn áp dụng cách thức tương tự của mình có thể xem ở bài hướng dẫn [ở đây](link-baihuongdan).

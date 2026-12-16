+++
title = "Cách tôi dựng blog tối giản siêu tốc với Zola và Cloudflare Pages"
date = 2026-12-16
description = "Hướng dẫn dựng blog tĩnh 1 cột 66ch, CSS nội tuyến, tự động sáng/tối theo hệ thống, build trong 26ms và host miễn phí trên Cloudflare Pages."
[taxonomies]
tags = ["blog", "zola", "minimalism", "cloudflare"]
+++
**Tóm tắt (BLUF):** Blog này được dựng bằng **Zola** (viết bằng Rust, một file thực thi duy nhất), nhúng toàn bộ CSS nội tuyến, dùng phông chữ hệ thống, tự động theo chế độ sáng/tối của máy và triển khai miễn phí trên **Cloudflare Pages**. Thời gian build toàn trang chỉ **26 ms**, dung lượng mỗi trang HTML dưới **9 KB** và có **0 request CSS/font ngoài**.

---

## 1. Vì sao chọn Zola thay vì Jekyll hay framework JS?

Trước đây tôi dùng Jekyll (Ruby). Vấn đề thực tế là muốn chạy thử trên máy Windows phải cài cả Ruby/Bundler, build chậm và kéo theo nhiều file cấu hình rườm rà.

Chuyển sang **Zola** giải quyết triệt để chuyện đó:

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

- **Chiều rộng đọc `66ch`:** Nằm đúng khoảng vàng `65ch–72ch` để mắt không bị mỏi khi quét ngang dòng.
- **Phông chữ hệ thống:** Dùng `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` và `ui-monospace` cho khối code → tải 0 KB font.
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

Trên giao diện, tôi dùng thẻ `<dialog>` có sẵn của HTML5 kết hợp khoảng 25 dòng JavaScript thuần. File `search_index.vi.json` **chỉ được tải khi người dùng bấm nút kính lúp hoặc gõ phím `/`** — nghĩa là lúc đọc bài bình thường, trình duyệt không tốn thêm bất kỳ byte dữ liệu nào.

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

Tôi viết toàn bộ bản nháp bằng Markdown trong Neovim (Second Brain), sau đó chạy đúng 1 lệnh `pub <tên-bài>` trong PowerShell. Script tự chuyển frontmatter YAML sang TOML của Zola, chép ảnh đính kèm vào `static/images/`, chạy `zola build` để kiểm tra không có lỗi rồi mới commit và push lên GitHub.

Ít thành phần nhất có thể, ít bước nhất có thể — để phần năng lượng còn lại dành trọn cho việc viết.

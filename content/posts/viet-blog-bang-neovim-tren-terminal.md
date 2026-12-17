+++
title = "Mình dùng Terminal để viết blog như nào?"
date = 2026-12-17
description = "Thiết lập quy trình viết, xem trước và đăng bài blog bằng Neovim trên Terminal — gọn nhẹ, mở nhanh trong tích tắc và chỉ cần 2 lệnh đơn giản."
[taxonomies]
tags = ["neovim", "terminal", "blog", "minimalism"]
+++
Sau khi dựng xong khung blog bằng **[Zola](https://www.getzola.org/)** (bạn có thể xem lại hướng dẫn [tại đây](/posts/cach-tao-blog-toi-gian-sieu-toc-voi-zola/)), điều tiếp theo mình muốn là **mở máy lên là viết được ngay**, không cần bật nhiều phần mềm nặng nề.

Giải pháp của mình là giữ toàn bộ bài nháp dạng file Markdown trong một thư mục riêng, viết bằng **[Neovim](https://neovim.io/)** ngay trên **[Windows Terminal](https://github.com/microsoft/terminal)** và đăng bài chỉ bằng một lệnh trong **[PowerShell](https://learn.microsoft.com/powershell/)**.

---

## 1. Mở Neovim thật nhanh trên Windows

Nếu bạn dùng Windows và chạy [Neovim](https://neovim.io/) trong [WSL2](https://learn.microsoft.com/windows/wsl/), có một mẹo nhỏ giúp tốc độ mở trình soạn thảo giảm từ gần 300 ms xuống còn khoảng **22 ms**: đặt toàn bộ file cài đặt của Neovim nằm trực tiếp bên trong phân vùng Linux (`~/.config/nvim`) thay vì đọc trực tiếp từ ổ `D:\` hay `C:\`.

Trên PowerShell, mình viết một hàm ngắn tên `nv` để chỉ cần gõ `nv <tên-file>` là mở thẳng bài viết trong Neovim mà không cần tự chuyển đổi đường dẫn.

---

## 2. Một lệnh `b` để xem và mở nhanh mọi bài viết

Thay vì phải mở cây thư mục tìm từng file bài viết dài ngoằng, mình tạo một lệnh viết tắt là `b` (viết tắt của *blog*) ngay trong PowerShell:

* Gõ **`b`**: Liệt kê toàn bộ bài đang có (đã đăng hay còn nháp) kèm số thứ tự `1, 2, 3...`.
* Gõ **`b 2`**: Mở ngay bài số 2 trong [Neovim](https://neovim.io/) để sửa.
* Gõ **`b ten-bai-moi`**: Tự tạo sẵn file mới với phần tiêu đề mẫu và mở lên để viết luôn.

Nhờ vậy, từ lúc mở Terminal đến lúc bắt đầu gõ dòng chữ đầu tiên chỉ mất vài giây.

---

## 3. Vừa viết vừa xem trước, ưng ý mới đăng

Để vừa sửa chữ trong [Neovim](https://neovim.io/) vừa xem trang web hiển thị ra sao, mình chia Terminal thành 2 tab nhỏ:

1. **Tab 1 — Bật xem trước tại máy:** Chạy `pub -Serve` để [Zola](https://www.getzola.org/) mở sẵn trang web thử nghiệm tại địa chỉ nội bộ.
2. **Tab 2 — Viết và đẩy bản thử:**
   * Gõ `b <số>` để sửa nội dung.
   * Gõ `b pub <số> -NoPush` để xuất bài sang thư mục web của Zola và kiểm tra lỗi — trình duyệt sẽ tự làm mới trang ngay lập tức mà chưa đẩy lên mạng.
   * Khi mọi thứ đã ổn, gõ **`b pub <số>`** (bỏ `-NoPush`). Lệnh này tự chuyển đổi định dạng, chép ảnh đính kèm, đẩy lên [GitHub](https://github.com/) và khoảng 10 giây sau **[Cloudflare Pages](https://pages.cloudflare.com/)** sẽ tự đưa bài mới lên mạng.

---

## Được gì và mất gì?

* **Được:** Trình viết chữ siêu nhẹ, không bị phân tâm bởi thanh công cụ rườm rà; toàn bộ bài viết lưu bằng file chữ thuần nên rất bền, chuyển sang nền tảng khác lúc nào cũng được.
* **Mất:** Bạn sẽ mất khoảng vài ngày đầu để làm quen với các phím di chuyển cơ bản của [Neovim](https://neovim.io/) và thiết lập sẵn 2 lệnh ngắn trong PowerShell.

> [!TIP]
> **Bạn chưa dựng khung blog tĩnh?**
>
> Quy trình trên phát huy hiệu quả nhất khi đi cùng một trang blog gọn nhẹ. Bạn có thể xem lại [vì sao mình chọn Zola](/posts/vi-sao-dung-zola/) và làm theo hướng dẫn dựng blog miễn phí từ đầu **[tại đây](/posts/cach-tao-blog-toi-gian-sieu-toc-voi-zola/)**.

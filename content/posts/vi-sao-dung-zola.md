+++
title = "Vì sao blog này dùng Zola + CSS nội tuyến"
date = 2026-12-16
description = "Tối giản hóa blog cá nhân xuống 1 cột 68ch, phông chữ hệ thống và 0 request CSS/font ngoài."
[taxonomies]
tags = ["blog", "minimalism", "zola"]
+++

Blog này được thiết kế với đúng một mục tiêu: **mở ra là đọc được ngay**.

- **Zola (Rust):** Một file thực thi duy nhất, build toàn bộ trang trong vài mili-giây, không cần cài Ruby hay Node.
- **0 request ngoài:** Toàn bộ CSS được nhúng trực tiếp trong `<style>`, dùng phông chữ hệ thống của máy người đọc.
- **Hai nhịp viết:** Ghi chú ngắn ở mục **Ghi chú (TIL/Notes)** và bài phân tích dài hơn ở mục **Bài viết**.

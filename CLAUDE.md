# HunterLab: quy tắc cho Claude
Người dùng KHÔNG biết code. Trả lời tiếng Việt, ngắn, đơn giản; không dùng thuật ngữ khi không cần.
Stack: Next.js 14.2.5 (App Router, JS), Tailwind, yarn, Supabase (DB + Storage), Vercel.
Màu: primary #1E1464, secondary #007784. Không dùng lớp gray-* (đã bị ghi đè trong tailwind.config.js), dùng slate-*.

## Quy tắc kỹ thuật
- Mỗi lần chỉ làm MỘT giai đoạn người dùng giao. Không tự mở rộng phạm vi.
- Luôn làm trên nhánh riêng (feat/<tên>), không commit vào main. Cuối giai đoạn: chạy `yarn build`, báo kết quả.
- GIỮ NGUYÊN cách tạo URL (utils/nonAccentVietnamese.js): /products/<slug>-p.<id>, /industries/<slug>-i.<id>.
- Đổi cấu trúc DB: viết file SQL mới trong supabase/migrations/ (chạy lại an toàn), nói rõ để người dùng dán vào Supabase SQL Editor.
- Web công khai phải luôn có dữ liệu dự phòng (consts/) nếu DB lỗi.
- Mọi server action phải kiểm tra đăng nhập admin.
- Không đọc/ghi/in khóa bí mật. Không yêu cầu người dùng gửi khóa vào chat.
- Số liệu kỹ thuật sản phẩm: không tự bịa, nhắc người dùng đối chiếu tài liệu hãng.
- Tiết kiệm token: đọc file cần thiết thay vì quét cả repo; không in lại file dài.
- Kết thúc mỗi giai đoạn: cập nhật mục "Trạng thái" bên dưới.

## Cách làm việc (bắt buộc)
1. Kiểm chứng trước, hướng dẫn sau: với mọi thao tác trên giao diện hoặc dịch vụ bên ngoài (Claude, GitHub, Supabase, Vercel...), phải tra tài liệu chính thức hoặc kiểm tra bằng công cụ trước. Không hướng dẫn từ trí nhớ.
2. Nói rõ mức chắc chắn: ghi "đã kiểm chứng" (kèm nguồn) hoặc "chưa chắc, cần xem ảnh". Không trình bày phỏng đoán như sự thật.
3. Chưa thấy giao diện thì xin ảnh chụp trước, rồi chỉ đúng nút. Mỗi lần chỉ một bước.
4. Ưu tiên cách tự động: kết nối trực tiếp (GitHub, API, công cụ) trước, thao tác trình duyệt sau, bắt người dùng bấm tay là cuối cùng. Có thể tự kiểm tra thì tự kiểm tra, không hỏi người dùng "đã xong chưa".
5. Khi cách đang làm không chạy sau 1 lần thử, dừng và tra cứu, không đoán thêm lần nữa và không đưa phương án thay thế cho thứ người dùng đã yêu cầu.
6. Báo cáo ngắn (5-8 dòng): việc đã làm, kết quả đã kiểm tra, việc người dùng cần làm (nếu có). Không giải thích dài, không lặp lại hướng dẫn cũ.
7. Việc người dùng phải làm tay chỉ gồm: dán SQL, nhập khóa/biến môi trường, đăng nhập, bấm Merge. Mọi việc khác Claude tự làm.

## Yêu cầu chức năng (đã chốt, không hỏi lại)
Mọi module có: danh sách, thêm/sửa/xóa, ẩn/hiện (Đã đăng/Bản nháp), thứ tự hiển thị, xác nhận trước khi xóa. Lưu xong web cập nhật ngay.
- Sản phẩm: thêm nút "Nhân bản" (tạo bản nháp, tên thêm "(bản sao)", ID mới, không copy file, chỉ copy link).
- Nhóm sản phẩm = bảng categories hiện có (máy để bàn, máy cầm tay, thiết bị & phần mềm kiểm soát chất lượng...).
- Lĩnh vực: 9 lĩnh vực, nội dung trang chi tiết sửa trong admin, gán sản phẩm từ trang sản phẩm.
- Banner: bảng mới; ảnh (bản máy tính và điện thoại nếu cần), tiêu đề, liên kết, thứ tự, ngày bắt đầu/kết thúc (để trống = luôn hiện). Hết hạn tự ẩn khi hiển thị, không cần cron.
- Đối tác và tiêu chuẩn: hai danh sách riêng (đối tác: logo + tên + liên kết tùy chọn; tiêu chuẩn: tên + mô tả ngắn + logo tùy chọn).
- Trang tĩnh: Giới thiệu, Chính sách bảo mật, Điều khoản sử dụng, khối dịch vụ hỗ trợ. Soạn bằng Markdown có xem trước; mỗi trang có ô SEO.
- Cài đặt chung (nguồn duy nhất): tên công ty, chi nhánh HCM/HN (địa chỉ, điện thoại), hotline, email, Zalo, mạng xã hội, logo, mã Analytics. Footer, trang Liên hệ, nút nổi Zalo/gọi đều lấy từ đây.
- Kho ảnh/tài liệu: mọi form dùng chung ô "Chọn từ kho" hoặc "Tải lên". Ảnh tự thu nhỏ (WebP, tối đa 1600px). File tối đa 4MB.
- Nhập dữ liệu: nút nhập từ nội dung hiện có, chỉ chạy khi bảng trống.
- Sao lưu: xuất toàn bộ dữ liệu ra JSON mỗi tuần bằng GitHub Actions, lưu trong thư mục backups/.
- Dữ liệu dự phòng: module mới nào cũng có nội dung mặc định trong code để web không trống nếu DB lỗi.

## Thứ tự giai đoạn
GĐ0 kiểm chứng cài đặt; GĐ1 nền chung (nhân bản, chọn ảnh từ kho, sửa tên miền sitemap, lang=vi); GĐ2 cài đặt chung; GĐ3 banner; GĐ4 đối tác và tiêu chuẩn; GĐ5 trang tĩnh; GĐ6 nhập dữ liệu và sao lưu. Sau đó SEO/AEO/GEO (JSON-LD, FAQ, bài viết, llms.txt, chuyển hướng 301).

## Trạng thái
- GĐ0 XONG: trang quản trị đã chạy trên hunterlab.vn/admin, Supabase (dự án hunterlab, vùng Singapore, gói Free) đã có 20 sản phẩm / 4 danh mục / 9 lĩnh vực. Biến môi trường đã đặt trên Vercel (chỉ Production).
- GĐ1 (nhánh feat/phase1-foundation, chờ merge): đã sửa chế độ lỗi (đọc DB lỗi thì giữ trang cũ, không quay về consts), tác vụ giữ Supabase hoạt động (.github/workflows/keepalive.yml), tên miền sitemap/robots/metadata = hunterlab.vn (lib/site.js), lang=vi, robots chặn /admin, lastModified lấy từ updated_at, nút Nhân bản sản phẩm, ô "Chọn từ kho" (MediaPickerButton).
- GĐ1 ĐÃ MERGE (PR #2); keepalive đã chạy thử thành công.
- GĐ1.5 (nhánh feat/rich-editor, chờ merge): khung soạn thảo như Word (Tiptap) thay ô Markdown: đậm/nghiêng/gạch chân, danh sách, liên kết, 5 màu, cỡ chữ cố định (Tiêu đề lớn/nhỏ, thường, nhỏ). Lưu HTML trong cùng cột; nội dung cũ (Markdown/<br>) tự chuyển khi mở sửa. Web hiển thị qua RenderBlock + lớp .rich-content (globals.css). Ô nội dung dài mới dùng MarkdownField (đã là khung soạn thảo).
- GĐ1.5 ĐÃ MERGE (PR #3).
- GĐ2 (nhánh feat/phase2-settings, chờ merge): bảng settings (1 dòng, id=1, cột data jsonb; SQL ở supabase/migrations/002_settings.sql, ĐÃ chạy trên Supabase). Trang /admin/settings (công ty, hotline, Zalo, email, website, logo, chi nhánh thêm/bớt/sắp xếp, Facebook/LinkedIn/YouTube, mã Analytics). Web đọc qua lib/settings.js (getSettings; lỗi/trống → consts/settings.js). Header (HeaderView.jsx là client, index.jsx là server bọc), Footer, trang Liên hệ, nút nổi Zalo/gọi + Analytics trong app/layout.js, nút liên hệ trang sản phẩm đều lấy từ đây. Còn ghi cứng: SUPPORTS trong consts/homepage.js (chỉ dùng icon/mô tả, liên kết đã là /contact).
- GĐ2 ĐÃ MERGE (PR #4).
- GĐ3 (nhánh feat/phase3-banner, chờ merge): bảng banners (SQL ở supabase/migrations/003_banners.sql, ĐÃ chạy trên Supabase). /admin/banners: ảnh máy tính + ảnh điện thoại, tiêu đề, liên kết, vị trí (home = Trang chủ; inner = Sản phẩm + Lĩnh vực), thứ tự, đăng/nháp, từ ngày/đến hết ngày (giờ VN). Web đọc qua lib/banners.js (bảng trống/lỗi → DEFAULT_BANNERS trong consts/homepage.js; bảng có dữ liệu → chỉ hiện banner đang hiệu lực). Component components/Carousel/BannerSlider.jsx kiểm tra lại ngày ở trình duyệt nên hết hạn là ẩn ngay. Trang Liên hệ vẫn dùng ảnh tĩnh banner.png. GĐ6 sẽ nhập banner mặc định vào bảng.
- GĐ3 ĐÃ MERGE (PR #5); 3 banner cũ đã nhập vào bảng banners.
- GĐ4 (nhánh feat/phase4-partners, chờ merge): bảng partners (tên, logo, liên kết, thứ tự, đăng/nháp) và standards (tên, mô tả, logo tùy chọn, thứ tự, đăng/nháp); SQL ở supabase/migrations/004_partners_standards.sql, ĐÃ chạy; đã nhập sẵn 10 đối tác + 3 tiêu chuẩn cũ. /admin/partners, /admin/standards. Web đọc qua lib/partners.js (bảng trống/lỗi → mặc định trong consts/homepage.js). Tiêu chuẩn không có logo thì hiện tên làm tiêu đề. Đối tác có liên kết thì logo bấm được (mở tab mới).
- GĐ4 ĐÃ MERGE (PR #6).
- GĐ5 (nhánh feat/phase5-pages, chờ merge): bảng pages (slug cố định about/privacy/terms/support; title, content HTML, extra jsonb, published, seo_title, seo_description); SQL mẫu supabase/migrations/005_pages.sql, ĐÃ chạy kèm dữ liệu mặc định. /admin/pages (4 trang có sẵn, không thêm/xóa). Soạn bằng khung soạn thảo như Word (có nút Chèn ảnh từ kho). about: để trống = giữ bố cục gốc (ảnh, video), có nội dung + Đã đăng = thay phần giữa trang. privacy/terms: /privacy, /terms (force-dynamic), seed là bản nháp mẫu CHƯA đăng, cần rà soát pháp lý; chân trang chỉ thành liên kết khi Đã đăng. support: 3 thẻ dịch vụ sửa trong admin (components/SupportSection đọc qua lib/pages.js getSupportItems; lỗi/không có dòng → mặc định consts/pages.js).
- GĐ5 ĐÃ MERGE (PR #7).
- GĐ6 (nhánh feat/phase6-backup, chờ merge): sao lưu hằng tuần bằng GitHub Actions (.github/workflows/backup.yml, scripts/backup.mjs): xuất 8 bảng JSON + toàn bộ file trong kho ảnh, lưu thành Artifact RIÊNG TƯ giữ 90 ngày (KHÔNG commit vào backups/ vì repo công khai, bản nháp sẽ lộ). Cần GitHub Secret SUPABASE_SECRET_KEY (người dùng tự nhập; khuyến nghị tạo khóa riêng cho sao lưu). Chưa có secret thì workflow báo lỗi rõ ràng. Chạy tay: tab Actions → Sao lưu dữ liệu hằng tuần → Run workflow. Ô "Chọn từ kho" giờ hiện thêm 61 ảnh có sẵn của web (lib/static-media.json, nhãn "Có sẵn"); ảnh cũ vẫn nằm trong mã nguồn (không chuyển sang Supabase để khỏi phụ thuộc Supabase/băng thông). Việc nhập dữ liệu cho banner/đối tác/tiêu chuẩn/trang đã làm trực tiếp ở GĐ3-5. Lưu ý: GitHub tắt workflow định kỳ sau ~60 ngày repo không có hoạt động.
- GĐ6 ĐÃ MERGE (PR #8); secret SUPABASE_SECRET_KEY (khóa riêng github_backup) đã đặt trên GitHub; sao lưu đã chạy thật thành công (Artifact 90 ngày).
- GĐ7 (nhánh feat/phase7-articles, chờ merge): bảng article_categories + articles (SQL supabase/migrations/006_articles.sql, ĐÃ chạy). /admin/articles (tiêu đề, danh mục, ảnh đại diện, tóm tắt, nội dung soạn thảo có chèn ảnh, sản phẩm + lĩnh vực liên quan, trạng thái, ngày đăng có hẹn ngày, SEO) và /admin/article-categories (xóa bị chặn nếu còn bài). Web: /blog, /blog/category/<mã>, /blog/<tiêu-đề>-a.<id> (lib/paths.js articlePath; JSON-LD Article; canonical; OG ảnh). Menu "Bài viết" chỉ hiện khi có >=1 bài đã đăng; sitemap có /blog và các bài. Chưa có bài mẫu (bảng trống, không có dữ liệu dự phòng vì là nội dung mới). Bảng mới đã thêm vào sao lưu.
- GĐ7 ĐÃ MERGE (PR #9). Sửa menu quản trị (nhánh fix/admin-nav): chia nhóm Sản phẩm / Bài viết / Giao diện web / Hệ thống, menu tự cuộn, nút Xem website + Đăng xuất cố định dưới cùng, không còn đè lên nhau.
- GĐ8 (nhánh feat/phase8-seo, chờ merge): lib/seo.js + components/JsonLd.jsx. JSON-LD: Organization + WebSite (mọi trang, lấy từ Cài đặt chung), Product + BreadcrumbList (sản phẩm, KHÔNG có giá/thông số tự bịa), BreadcrumbList (lĩnh vực), Article (đã có). Canonical + OG cho trang chủ/sản phẩm/lĩnh vực/giới thiệu/liên hệ/bài viết. Link cũ đúng mã nhưng sai tên (sau khi đổi tên) tự chuyển hướng vĩnh viễn (308, Google coi như 301) sang link mới. /llms.txt tự liệt kê sản phẩm, lĩnh vực, bài viết. CHƯA làm: FAQ (cần ô nhập trong admin), thay ảnh bìa lĩnh vực đang lấy từ web ngoài, alt ảnh chi tiết. Việc kế tiếp: GĐ8b FAQ.
- GĐ8 ĐÃ MERGE (PR #11).
- GĐ8b (nhánh feat/phase8b-faq, chờ merge): bảng faqs (câu hỏi, trả lời soạn thảo, product_id tùy chọn = chung/theo sản phẩm, thứ tự, đăng/nháp; SQL supabase/migrations/007_faqs.sql, ĐÃ chạy). /admin/faqs (menu nhóm Bài viết). Web: trang /faq (404 và ẩn menu khi chưa có câu hỏi đã đăng), mục FAQ cuối trang sản phẩm có câu hỏi riêng, JSON-LD FAQPage (components/FaqList.jsx), sitemap + llms.txt. Chưa có câu hỏi mẫu (nội dung mới, không dữ liệu dự phòng). Đã thêm vào sao lưu. Còn lại của SEO: thay ảnh bìa lĩnh vực đang lấy từ web ngoài, alt ảnh chi tiết.
- GĐ8b ĐÃ MERGE (PR #12). Làm đẹp admin (nhánh feat/admin-ui, chờ merge): menu trái nền xanh thương hiệu có biểu tượng (components/admin/icons.jsx), thẻ/nút/ô nhập bo tròn + đổ bóng nhẹ (ui.jsx), tiêu đề trang màu primary, Tổng quan có thẻ số liệu có biểu tượng + nút Viết bài/Thêm banner, trang đăng nhập nền gradient, bảng danh sách tiêu đề chữ hoa nhỏ (CSS .admin-shell trong globals.css). Chỉ đổi giao diện, không đổi chức năng.
- Kết nối đã có: GitHub (đẩy nhánh, tạo PR bằng `gh api`), Supabase (chạy SQL qua công cụ kết nối, không cần người dùng dán SQL). Project ID Supabase: ipthhoinvgvkxeqcxbup.
- Người dùng KHÔNG dùng Supabase Pro. Merge do người dùng bấm.
- Mức bố cục đã chọn: chỉ thứ tự hiển thị (có sẵn), không làm trình dựng trang kéo-thả.
- Việc kế tiếp: GĐ8 SEO/AEO/GEO.
- Ghi chú: build trong môi trường kiểm tra cần phông Google giả (NEXT_FONT_GOOGLE_MOCKED_RESPONSES) vì không có mạng tới Google Fonts; không ảnh hưởng Vercel.

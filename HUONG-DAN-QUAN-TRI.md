# Hướng dẫn cài đặt và dùng trang quản trị HunterLab

Trang quản trị nằm tại **https://hunterlab.vn/admin**. Dữ liệu (sản phẩm, danh mục, lĩnh vực, ảnh) được lưu ở **Supabase**, một dịch vụ cơ sở dữ liệu có gói miễn phí.

> **An toàn:** cho tới khi bạn làm xong Phần A, website vẫn chạy y như cũ bằng dữ liệu cũ. Nếu có bước nào trục trặc, web công khai không bị ảnh hưởng.

---

## Phần A. Cài đặt một lần (khoảng 30 phút)

### Bước 1. Tạo dự án Supabase
1. Vào https://supabase.com, đăng nhập (có thể dùng tài khoản GitHub).
2. Bấm **New project**. Đặt tên `hunterlab`, đặt **Database password** (lưu lại ở nơi an toàn, web không cần dùng mật khẩu này), chọn vùng gần Việt Nam (ví dụ **Southeast Asia – Singapore**), bấm **Create new project** và đợi vài phút.

### Bước 2. Tạo các bảng dữ liệu
1. Trong Supabase, mở **SQL Editor** → **New query**.
2. Mở file `supabase/schema.sql` trong gói này bằng Notepad, chọn hết (Ctrl+A), sao chép (Ctrl+C).
3. Dán vào ô SQL Editor, bấm **Run**. Thấy chữ **Success** là xong. (Chạy lại nhiều lần cũng không sao.)

### Bước 3. Lấy địa chỉ và khóa
1. **Địa chỉ dự án (Project URL):** bấm nút **Connect** ở đầu trang dự án, hoặc vào Project Settings. Có dạng `https://abcdxyz.supabase.co`.
2. **Secret key:** vào **Project Settings → API Keys**, mục **Secret keys**, bấm biểu tượng sao chép. Khóa này bắt đầu bằng `sb_secret_`.
   - Nếu dự án của bạn chưa có mục này, bấm **Create new API keys**. Hoặc dùng tạm khóa `service_role` ở tab **Legacy API Keys** (dán vào biến `SUPABASE_SERVICE_ROLE_KEY` thay vì `SUPABASE_SECRET_KEY` ở Bước 5).
3. **Không gửi khóa này cho bất kỳ ai** và không đăng lên GitHub: ai có khóa này đều đọc và sửa được toàn bộ dữ liệu.

### Bước 4. Đưa code mới lên GitHub
1. Giải nén file `hunterlab-admin-update.zip` ra một thư mục.
2. Vào trang GitHub của dự án `hunterlab` → **Add file → Upload files**.
3. Kéo thả **toàn bộ nội dung bên trong thư mục vừa giải nén** (các thư mục `app`, `components`, `lib`, `supabase`... và các file lẻ) vào khung upload. Giữ nguyên cấu trúc thư mục.
   - Nếu GitHub báo giới hạn số file mỗi lần, chia làm 2–3 lần tải lên.
   - File trùng tên sẽ được ghi đè, đó là chủ ý.
4. Kéo xuống dưới, ghi một dòng mô tả (ví dụ `Thêm trang quản trị`), bấm **Commit changes**.
5. Vercel tự động build lại. Lúc này web vẫn như cũ vì chưa có biến môi trường.

### Bước 5. Khai báo biến môi trường trên Vercel
Vào Vercel → dự án `hunterlab` → **Settings → Environment Variables**, thêm lần lượt 5 biến (Name / Value):

| Name | Value |
|---|---|
| `SUPABASE_URL` | địa chỉ ở Bước 3 |
| `SUPABASE_SECRET_KEY` | khóa `sb_secret_...` ở Bước 3 |
| `ADMIN_EMAIL` | email bạn dùng để đăng nhập quản trị |
| `ADMIN_PASSWORD` | mật khẩu đăng nhập quản trị (dài, khó đoán) |
| `SESSION_SECRET` | một chuỗi ngẫu nhiên dài ít nhất 32 ký tự (có thể nhờ trình quản lý mật khẩu tạo giúp) |

Sau đó vào **Deployments**, chọn bản mới nhất → menu **⋯ → Redeploy**.

### Bước 6. Nhập dữ liệu hiện có
1. Mở https://hunterlab.vn/admin và đăng nhập bằng `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Ở trang **Tổng quan**, bấm **Nhập dữ liệu từ website hiện tại**. Toàn bộ 20 sản phẩm, 4 danh mục, 9 lĩnh vực được chuyển vào. Giao diện và đường dẫn không đổi.
3. Mở thử website để kiểm tra mọi thứ vẫn hiển thị bình thường.

Xong! Từ giờ mọi thay đổi làm trong trang quản trị.

---

## Phần B. Dùng hằng ngày

- **Thêm sản phẩm:** Sản phẩm → *Thêm sản phẩm* → điền tên, chọn danh mục, tải ảnh đại diện → *Lưu thay đổi*. Web cập nhật ngay.
- **Bản nháp:** đặt Trạng thái là *Bản nháp* để lưu mà chưa hiện trên web.
- **Thứ tự:** ô *Thứ tự hiển thị*, số nhỏ hiện trước.
- **Lĩnh vực của sản phẩm:** tích chọn ngay trong trang sửa sản phẩm. Sản phẩm sẽ tự hiện ở trang lĩnh vực tương ứng (trừ danh mục đã ngừng sản xuất).
- **Mô tả và thông số:** nhấn Enter 2 lần để sang đoạn mới; `**chữ**` để in đậm; dòng bắt đầu bằng `- ` để tạo danh sách. Có nút *Xem trước*.
- **Ảnh:** bấm *Tải ảnh lên*. Ảnh lớn được tự thu nhỏ. Tất cả ảnh đã tải nằm ở mục **Thư viện ảnh** (có nút sao chép link).
- **SEO:** mỗi sản phẩm và lĩnh vực có mục *Thông tin SEO* (tiêu đề và mô tả hiển thị trên Google). Để trống thì web dùng tên sản phẩm.

## Phần C. Lưu ý

1. **Dung lượng:** mỗi ảnh/PDF tải lên tối đa khoảng **4MB**. File lớn hơn, hãy nén nhỏ lại hoặc dán đường link nếu file đã có ở nơi khác (các tài liệu PDF cũ trên hunterlab.com vẫn dùng bình thường).
2. **Đổi tên sản phẩm sẽ đổi đường dẫn** (vì đường dẫn tạo từ tên). Link cũ vẫn mở được nhưng chưa tự chuyển hướng; việc này sẽ xử lý ở giai đoạn SEO.
3. **Supabase gói miễn phí tự tạm dừng dự án nếu ít hoạt động trong khoảng 1 tuần.** Khi đó trang quản trị không vào được, còn website công khai tự dùng dữ liệu dự phòng (dữ liệu cũ). Vào Supabase bấm **Resume project** để chạy lại, hoặc nâng lên gói trả phí nếu web quan trọng. Xem giới hạn hiện tại tại supabase.com/pricing.
4. **Bảo mật:** dùng mật khẩu dài; chỉ có một tài khoản quản trị. Nếu nghi lộ khóa Supabase, hãy tạo khóa mới trong Supabase rồi cập nhật trên Vercel.
5. **Muốn quay về như cũ:** xóa các biến `SUPABASE_*` trên Vercel và Redeploy, web sẽ dùng lại dữ liệu cũ trong code.
6. **Chưa có trong giai đoạn này:** sửa các lỗi SEO của web (sitemap đang trỏ tên miền cũ, thẻ ngôn ngữ), mục Bài viết, FAQ, schema và `llms.txt`, trang Cài đặt chung.

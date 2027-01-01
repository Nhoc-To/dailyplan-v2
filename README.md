# DailyPlan V2

Ứng dụng desktop quản lý lịch tuần, công việc theo giờ, thời khóa biểu, mục tiêu năm và báo cáo. Dự án dùng Electron, React, TypeScript và Vite.

[Hướng dẫn sử dụng DailyPlan V2 trên Windows](docs/HUONG_DAN_SU_DUNG.md) gồm cài đặt, nâng cấp, các màn hình, sao lưu và khôi phục dữ liệu.

## Chạy dự án

Dùng Node.js 22 và npm. Từ thư mục chứa `package.json`, cài thư viện lần đầu rồi mở ứng dụng.

```sh
npm ci
npm run dev
```

| Lệnh | Chức năng |
| --- | --- |
| `npm test` | Kiểm thử nền tảng và nghiệp vụ |
| `npm run build` | Kiểm tra TypeScript và biên dịch ứng dụng |
| `npm run dist:win` | Tạo bản cài đặt Windows và bản Portable trong `release/` |
| `npm run dist:portable` | Chỉ tạo bản Portable cho Windows |
| `npm run dist:linux` | Trên Ubuntu x64, biên dịch rồi tạo bộ cài Debian và AppImage trong `release/` |

## Ubuntu 26.04 LTS x64

Để tự build, dùng Git đã đăng nhập vào tài khoản có quyền đọc kho, Node.js 22 và npm. Chạy các lệnh dưới đây bằng tài khoản người dùng trong thư mục cá nhân trên Ubuntu.

```sh
git clone https://github.com/Nhoc-To/dailyplan-v2.git
cd dailyplan-v2
npm ci
npm test
npm run dist:linux
```

Nếu đã clone trước đó, cập nhật bằng `git pull --ff-only` trên nhánh `main` rồi chạy lại từ bước `npm ci`. Bản Windows và Ubuntu cần thư viện riêng trong `node_modules`.

Cũng có thể mở **Actions → Ubuntu 26.04 x64 → Run workflow** và chọn `main`. Tải tệp `DailyPlan-Ubuntu-26.04-amd64` trong phần **Artifacts** của lượt chạy thành công. Giải nén, mở terminal trong thư mục chứa hai gói và chạy `sha256sum -c SHA256SUMS`. Giữ đúng một phiên bản mỗi loại trong thư mục khi dùng các lệnh bên dưới.

Chọn một trong hai cách sử dụng từ thư mục chứa gói đã tải hoặc thư mục `release/` sau khi tự build.

- **Cài vào hệ thống** bằng `sudo apt install ./dailyplan-v2_*.deb`. Mở DailyPlan V2 từ danh sách ứng dụng. Gỡ bằng `sudo apt remove dailyplan-v2`.
- **Chạy AppImage** bằng `chmod +x ./dailyplan-v2-*.AppImage` rồi `./dailyplan-v2-*.AppImage`. Nếu báo thiếu `libfuse.so.2`, cài [libfuse2t64](https://packages.ubuntu.com/en/resolute/libfuse2t64) bằng `sudo apt install libfuse2t64`.

Hai bản dùng chung hồ sơ theo tài khoản Ubuntu, mặc định ở `~/.config/DailyPlan_V2_App`. Để chuyển kế hoạch từ Windows, dùng tính năng sao lưu và nạp JSON bên dưới.

## Cấu trúc

| Thư mục | Nội dung |
| --- | --- |
| [src](src/) | Giao diện, nghiệp vụ và kiểm thử ứng dụng |
| [electron](electron/) | Cửa sổ desktop, lưu dữ liệu, sao lưu và nhắc việc |
| [resources](resources/) | Biểu tượng và giao diện thông báo nổi |
| [scripts](scripts/) | Chuẩn bị môi trường, kiểm thử desktop và tạo biểu tượng |
| [docs/specs](docs/specs/) và [docs/app_specification](docs/app_specification/) | Đặc tả chức năng và thiết kế |
| [docs/plans](docs/plans/) | Lộ trình, kế hoạch kỹ thuật và báo cáo kiểm thử |
| [docs/sessions](docs/sessions/) | Nhật ký phát triển và bàn giao |

Để xem các thay đổi gần nhất, đọc [kế hoạch kỹ thuật](docs/plans/2026-12-31-dailyplan-technical-delivery-and-refactor.md), [nhật ký triển khai](docs/plans/dailyplan-delivery-log.md) và [kết quả kiểm tra desktop](docs/plans/2026-12-31-dailyplan-post-implementation-review.md).

## Dữ liệu cá nhân

Trên cùng tài khoản Windows, bản phát triển, Portable và bản cài đặt mặc định dùng chung hồ sơ tại `%APPDATA%\DailyPlan_V2_App`. Để chuyển máy, dùng **Tệp → Sao lưu toàn bộ dữ liệu (JSON)** trên máy cũ và **Tệp → Nạp dữ liệu từ file JSON** trên máy mới. Giữ bản sao lưu bên ngoài kho mã nguồn.

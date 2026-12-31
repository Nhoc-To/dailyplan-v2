# DailyPlan V2

Ứng dụng desktop quản lý lịch tuần, công việc theo giờ, thời khóa biểu, mục tiêu năm và báo cáo. Dự án dùng Electron, React, TypeScript và Vite.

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

# Kế Hoạch Triển Khai: Chế Độ Chỉnh Sửa Trực Quan Trực Tiếp & Hộp Hoạt Ảnh Canvas Co Giãn Rộng - Dài Linh Hoạt (LMS In-Context Customizer & Resizable Canvas Widget Box)

> **Mục tiêu cốt lõi:** Hiện thực hóa trọn vẹn yêu cầu tùy biến giao diện toàn năng theo cơ chế trực quan tinh gọn và linh hoạt nhất:
> 1. **Logo Dropbox:** Menu thả xuống tích hợp ngay khi nhấp vào Logo thương hiệu (Chế độ Chỉnh sửa LMS, Xuất PDF, Sao lưu/Nhập Theme JSON, Khôi phục mặc định), giữ nguyên 4 tab điều hướng chuẩn trên HeaderBar.
> 2. **Chế độ Chỉnh sửa Trực quan kiểu LMS (In-Context Click-to-Edit):** Thao tác trực tiếp trên giao diện ứng dụng chính (Lịch tuần 8 ô, Thời khóa biểu); **bấm vào đâu thì mở bảng thuộc tính (Inspector Panel) ở đó** để tinh chỉnh mọi thông số vi mô (màu sắc, bo góc, viền, cỡ chữ, đổ bóng) kèm xem trước trực tiếp 60fps qua biến CSS.
> 3. **Hộp Hoạt Ảnh Canvas Độc Lập (Thay thế hoàn toàn Animation Ô Trống):** 
>    - **Loại bỏ hoàn toàn animation ô trống cố định trong bảng:** Bảng tuần 8 ô trở về đúng bản chất tinh gọn, tập trung 100% cho dòng công việc.
>    - **Chuyển toàn bộ hoạt họa sang Hộp Hoạt Ảnh Canvas (Canvas Widget Box):** Người dùng có thể dán link ngoài (GIF/WebP/SVG), tải ảnh từ máy tính (Upload), hoặc chọn mẫu SVG.
>    - **Định vị linh hoạt:** Tự do trên Canvas (kéo di chuyển khắp nơi) hoặc ghim cố định vào một ngày cụ thể.
> 4. **Kéo Co Giãn Cả Chiều Rộng Lẫn Chiều Dài / Chiều Cao (2D Drag-to-Resize):** 
>    - Người dùng có thể **kéo chốt góc để thay đổi đồng thời cả Chiều Rộng lẫn Chiều Dài/Cao** (70px - 480px) trực tiếp trên màn hình, hoặc kéo các chốt cạnh dưới / cạnh phải để chỉnh riêng từng chiều (Figma / Miro style).
>    - Inspector Drawer cung cấp 2 thanh trượt riêng biệt cho **Độ rộng (Width)** và **Chiều dài/cao (Height)** kèm các nút chọn nhanh (Auto, 140px, 200px, 280px).
> 5. **Cam kết Tiêu Chuẩn "Zero AI Slop":** 100% biểu tượng vector SVG chuẩn từ thư viện `lucide-react`, tuyệt đối không dùng emoji làm nhãn nút; kiểu chữ tinh tế, TypeScript chặt chẽ không `any`, CSS biến đổi 60fps tức thì.

---

## 1. Trải Nghiệm Người Dùng & Luồng Tương Tác (UX Flow)

```mermaid
flowchart TD
    subgraph Entry [1. Điểm Truy Cập & Menu]
        Logo["Logo DailyPlan Planner"] -->|Nhấp chuột| LogoDropbox["Logo Dropbox Menu (Lucide Icons)"]
        LogoDropbox -->|Bật| EditMode["Chế độ Chỉnh Sửa Trực Quan (LMS Mode)"]
        LogoDropbox -->|Tác vụ khác| BackupPDF["Xuất PDF / Sao lưu JSON / Khôi phục gốc"]
    end

    subgraph LMS_Workspace [2. Không Gian Chỉnh Sửa Trực Tiếp Trên Ứng Dụng]
        Banner["EditModeBanner: Nhấp phần tử hoặc [+ Thêm Hộp Hoạt Ảnh]"]
        GridStage["Ma Trận Tuần 8 Ô (Inspectable Elements - Gọn Gàng, Không Ô Trống Chiếm Chỗ)"]
        CanvasWidgetsLayer["Lớp Hộp Hoạt Ảnh Canvas (Draggable / Pinned / 2D Resizable)"]

        GridStage -->|Click Tiêu Đề| InspectHeader["Inspector: Màu nền header, Chữ thứ ngày, Chiều cao, Today Glow"]
        GridStage -->|Click Thẻ Ngày| InspectCard["Inspector: Bo góc 0-28px, Độ dày viền, Kiểu viền, Đổ bóng"]
        GridStage -->|Click Dòng Việc| InspectRow["Inspector: Chiều cao dòng 24-46px, Cỡ chữ, Checkbox, Tiến độ"]
        
        CanvasWidgetsLayer -->|Kéo Drag Bar| MoveWidget["Di chuyển tự do khắp Canvas"]
        CanvasWidgetsLayer -->|Kéo Chốt Góc / Cạnh| ResizeWidget["Co giãn linh hoạt Cả Chiều Rộng Lẫn Chiều Dài (70px - 480px)"]
        CanvasWidgetsLayer -->|Click Widget| InspectWidget["Inspector: Nguồn URL/Upload/Preset, Ghim/Tự do, Rộng - Dài, Châm ngôn"]
    end

    subgraph Inspector_Drawer [3. Bảng Thuộc Tính Trượt Phía Phải (Inspector Drawer)]
        Breadcrumbs["Breadcrumb Quick Switcher: Toàn Bộ App | Thẻ Ngày | Tiêu Đề | Dòng Việc | Hộp Hoạt Ảnh | Cuối Tuần"]
        ControlsEngine["Bộ điều khiển Sliders & Color Pickers (Width & Height Sliders)"]
        ControlsEngine -->|Cập nhật tức thời 60fps| CSSRoot[":root CSS Custom Properties & Widget Store"]
    end

    EditMode --> Banner
    Banner --> GridStage
    Banner --> CanvasWidgetsLayer
    InspectHeader --> Inspector_Drawer
    InspectCard --> Inspector_Drawer
    InspectRow --> Inspector_Drawer
    InspectWidget --> Inspector_Drawer
```

### 1.1. Menu Thả Xuống Từ Logo (Logo Dropbox)
- **Vị trí:** Khối Logo thương hiệu `DailyPlan Planner` ở góc trái HeaderBar.
- **Thao tác:** Nhấp chuột vào Logo mở menu:
  - `Palette` **Chế độ Chỉnh sửa Giao diện:** Bật/tắt chế độ chỉnh sửa trực quan (LMS Mode).
  - `FileText` **Xuất file PDF:** Xuất bản in toàn bộ lịch tuần ra file PDF chuyên nghiệp.
  - `Download` **Sao lưu Theme (JSON):** Xuất cấu hình giao diện đã tùy chỉnh thành file JSON.
  - `Upload` **Nhập Theme từ JSON:** Nạp theme giao diện từ file JSON có sẵn.
  - `RotateCcw` **Khôi phục giao diện gốc:** Reset toàn bộ về chuẩn Pastel ban đầu.
- **Lợi ích:** HeaderBar giữ nguyên độ thanh thoát với 4 tab chính (`Kế hoạch tuần`, `Tiến độ`, `Thời khóa biểu`, `Kế hoạch năm`), không bị chật chội.

### 1.2. Hộp Hoạt Ảnh Canvas Độc Lập & Cơ Chế Co Giãn 2 Chiều Rộng - Dài
- **Không còn Animation Ô Trống cố định:** Các ô lịch chỉ hiển thị các dòng công việc và checkbox thật; toàn bộ hoạt họa chuyển sang các Hộp Hoạt Ảnh Canvas độc lập.
- **3 Nguồn Hoạt Ảnh (Source Types):**
  1. `url`: Dán link ảnh GIF, WebP, SVG hoặc Lottie trực tiếp từ nguồn ngoài (Giphy, Tenor, LottieFiles...). Kèm 4 nút link mẫu (Lofi Study Girl, Pixel Cat, Coffee Cup, Cute Slime).
  2. `upload`: Tải file ảnh động GIF/WebP/PNG/SVG trực tiếp từ máy tính (lưu trữ base64 trong theme).
  3. `preset`: 6 bộ hoạt họa vector SVG nghệ thuật (Cà phê bốc khói, Mầm cây vươn mình, Sao đêm lấp lánh, Sóng biển, Mây trôi, Mèo ngủ cuộn tròn).
- **2 Chế Độ Vị Trí (Placement Modes):**
  1. `free-canvas`: Tự do trên Canvas. Giữ thanh Drag Bar để kéo thả di chuyển tới bất cứ đâu xung quanh bảng tuần.
  2. `pinned-to-day`: Ghim cố định vào Thẻ Ngày cụ thể (Thứ Hai .. Chủ Nhật, hoặc Ô Khẩn Cấp).
- **Co Giãn Cả Chiều Rộng & Chiều Dài / Cao (2D Drag-to-Resize):**
  - **Kéo chốt góc (`.widget-resize-se` / Grip):** Thay đổi đồng thời cả chiều rộng và chiều dài theo vệt di chuột (`dx`, `dy`).
  - **Kéo chốt cạnh dưới (`.widget-resize-s`):** Điều chỉnh riêng chiều dài / chiều cao mà không ảnh hưởng chiều rộng.
  - **Kéo chốt cạnh phải (`.widget-resize-e`):** Điều chỉnh riêng chiều rộng mà không ảnh hưởng chiều dài.
  - **Hai thanh trượt trong Inspector Drawer:** Cung cấp thanh trượt điều chỉnh chính xác từng pixel cho cả **Độ rộng (Width)** và **Chiều dài/cao (Height)**, kèm chế độ chiều cao tự động `Auto`.

---

## 2. Cấu Trúc Dữ Liệu Miền (Domain Models)

Tại `src/types/domain.ts`:
```typescript
export type InspectedTargetType =
  | 'globalApp'      // Toàn bộ ứng dụng, phông chữ, nền app
  | 'dayCard'        // Thẻ ngày, bo góc thẻ, viền thẻ, đổ bóng
  | 'dayHeader'      // Tiêu đề thứ ngày, nền header, chữ ngày, hôm nay
  | 'taskRow'        // Dòng công việc, chiều cao hàng, cỡ chữ, checkbox
  | 'canvasWidgets'  // Hộp hoạt ảnh Canvas (Widgets / Stickers)
  | 'weekendCell'    // Ngày cuối tuần T7/CN
  | 'urgentCell';    // Ô mục tiêu khẩn cấp Ô 1

export type FontFamilyType =
  | 'Inter'
  | 'Be Vietnam Pro'
  | 'JetBrains Mono'
  | 'Quicksand'
  | 'Playfair Display';

export type BorderStyleType = 'solid' | 'dashed' | 'dotted';
export type ShadowModeType = 'none' | 'soft' | 'elevated' | 'glow';

export type WidgetPresetKey =
  | 'coffee'
  | 'sprout'
  | 'stars'
  | 'waves'
  | 'clouds'
  | 'cat';

export type WidgetSourceType = 'preset' | 'url' | 'upload';
export type WidgetPlacementMode = 'free-canvas' | 'pinned-to-day';

export interface CanvasAnimationWidget {
  id: string;
  sourceType: WidgetSourceType;
  contentUrl: string; // Link URL ngoài hoặc base64 data URL
  presetKey?: WidgetPresetKey;
  caption?: string;
  showCaption: boolean;
  placementMode: WidgetPlacementMode;
  pinnedDay?: DayType; // Ngày ghim nếu placementMode === 'pinned-to-day'
  position?: { x: number; y: number }; // Tọa độ nếu placementMode === 'free-canvas'
  width: number; // Chiều rộng (px), ví dụ: 175 (70px - 480px)
  height?: number | 'auto'; // Chiều dài / chiều cao (px), ví dụ: 195 hoặc 'auto' (70px - 480px)
  opacity: number; // 0.2 - 1.0
  borderRadius: number; // 0 - 24
  hasCardBackground: boolean; // true = thẻ nổi có viền/đổ bóng, false = sticker trong suốt
  createdAt: string;
}

export interface AppearanceSettings {
  // 1. Toàn bộ App & Phông chữ
  fontFamily: FontFamilyType;
  accentColor: string;
  appBgColor: string;

  // 2. Thẻ Ngày (Card)
  cardBgColor: string;
  cardOpacity: number;
  borderRadiusCard: number;
  borderWidth: number;
  borderStyle: BorderStyleType;
  borderColor: string;
  shadowMode: ShadowModeType;

  // 3. Tiêu Đề Ngày (Header)
  dayHeaderBg: string;
  dayHeaderTextColor: string;
  dayHeaderDateColor: string;
  dayHeaderHeight: number;
  headerFontSize: number;
  headerFontWeight: number;
  todayColor: string;
  weekendColor: string;
  urgentColor: string;

  // 4. Dòng Công Việc (Task Row)
  rowHeight: number;
  taskFontSize: number;
  textPrimaryColor: string;
  tableBorderColor: string;
  borderRadiusCheckbox: number;
  progressColor: string;

  // 5. Danh Sách Hộp Hoạt Ảnh Canvas (Widget Boxes)
  widgets: CanvasAnimationWidget[];
}
```

---

## 3. Các Bước Triển Khai Mã Nguồn Cụ Thể (Implementation Plan)

### Task 1: Tầng Dữ Liệu Miền & Theme Applier Engine
- **Files:**
  - Modify: `src/types/domain.ts`
  - Create: `src/utils/themeApplier.ts`
  - Create: `src/hooks/useAppearanceSettings.ts`
- **Nội dung:**
  - Định nghĩa kiểu `CanvasAnimationWidget` với cả `width` và `height`.
  - Cung cấp `DEFAULT_APPEARANCE_SETTINGS` với 2 widget mẫu (1 widget nổi kéo thả GIF Lofi 175x195px và 1 widget ghim ngày Chủ Nhật 160x165px).
  - Cài đặt `themeApplier.ts` inject các biến CSS vào `:root` đạt 60fps.
  - Cài đặt hook `useAppearanceSettings` với các phương thức CRUD widget (`addWidget`, `updateWidget`, `deleteWidget`).

---

### Task 2: Component Hộp Hoạt Ảnh Canvas (CanvasWidgetBox)
- **Files:**
  - Create: `src/components/common/CanvasWidgetBox.tsx`
- **Nội dung:**
  - Hỗ trợ co giãn 2 chiều:
    - Container áp dụng `width: w.width + 'px'`, `height: w.height === 'auto' || !w.height ? 'auto' : w.height + 'px'`.
    - Inner container `.widget-media-container` styled `flex: 1; min-height: 0; width: 100%;` và ảnh bên trong `max-width: 100%; max-height: 100%; object-fit: contain;`.
    - Chốt góc co giãn cả rộng & dài (`se`, `sw`), chốt cạnh dưới chỉnh chiều dài (`s`), chốt cạnh phải chỉnh chiều rộng (`e`).
  - Hỗ trợ di chuyển tự do qua thanh kéo Drag Bar.
  - Hiển thị ảnh URL ngoài, file upload, hoặc 6 bộ vector SVG preset.
  - Hiển thị câu châm ngôn (nếu bật).
  - Ẩn hoàn toàn các chốt kéo khi thoát chế độ sửa.

---

### Task 3: Logo Dropbox & Thanh HeaderBar
- **Files:**
  - Modify: `src/components/HeaderBar.tsx`
  - Create: `src/components/customization/EditModeBanner.tsx`
- **Nội dung:**
  - Tích hợp menu dropdown vào Logo `brand-group` với các nút icon `lucide-react` (Bật/tắt chế độ sửa, Xuất PDF, Sao lưu/Nhập JSON, Khôi phục gốc).
  - Giữ nguyên 4 tab chính (`Kế hoạch tuần`, `Tiến độ`, `Thời khóa biểu`, `Kế hoạch năm`).
  - Thêm `EditModeBanner` với nút `+ Thêm Hộp Hoạt Ảnh (Canvas Box)` và `✕ Thoát Chế Độ Sửa`.

---

### Task 4: Bảng Thuộc Tính Trực Quan (Inspector Drawer)
- **Files:**
  - Create: `src/components/customization/InspectorDrawer.tsx`
- **Nội dung:**
  - Bảng trượt bên phải với Breadcrumb tinh gọn:
    - `Toàn Bộ App` | `Thẻ Ngày` | `Tiêu Đề` | `Dòng Việc` | `Hộp Hoạt Ảnh` | `Cuối Tuần`.
  - Bộ điều khiển chi tiết cho từng hộp hoạt ảnh:
    - Chọn hộp đang chỉnh sửa hoặc `+ Thêm Hộp Mới`.
    - Chọn nguồn: URL (kèm link mẫu), Tải file lên, hoặc Kho SVG.
    - Chọn vị trí: Tự do trên Canvas vs Ghim vào ngày.
    - Châm ngôn, độ mờ, bo góc, khung thẻ nổi vs sticker.
    - **Hai thanh trượt riêng biệt:** Độ rộng (Width: 70px - 480px) và Chiều dài/cao (Height: 70px - 480px) kèm nút Auto, đồng bộ hai chiều với thao tác kéo chốt chuột trên màn hình.
    - Nút Xóa Hộp Này và Thêm Hộp Khác.

---

### Task 5: Tích Hợp Vào Bảng Tuần 8 Ô & Layout App
- **Files:**
  - Modify: `src/components/GridSheetTable.tsx` & `src/components/DayCell.tsx`
  - Modify: `src/App.tsx`
  - Create: `src/styles/customization.css`
  - Modify: `src/index.css`
- **Nội dung:**
  - Thêm class `inspectable` và sự kiện click vào Tiêu đề ngày, Thẻ ngày, Dòng việc.
  - Render các widget ghim vào chân thẻ ngày tương ứng.
  - Render lớp `floatingWidgetsLayer` trên canvas để chứa các widget tự do có thể kéo thả và co giãn cả rộng lẫn dài.
  - Bổ sung toàn bộ CSS viền inspectable, drawer, animation chuyển động, chốt resize handles (`.widget-resize-se`, `.widget-resize-s`, `.widget-resize-e`, `.widget-resize-grip`).

---

## 4. Kế Hoạch Kiểm Thử & Xác Minh (Verification Plan)

### Automated Tests
1. **Cập nhật `src/tests/runAllTests.ts`:**
   - Test 1: Kiểm tra cấu trúc `DEFAULT_APPEARANCE_SETTINGS` và mảng `widgets` chứa đầy đủ `width` và `height`.
   - Test 2: Kiểm tra hàm `applyAppearanceSettings` gán chuẩn xác tất cả biến CSS.
   - Test 3: Kiểm tra các thao tác `addWidget`, `updateWidget`, `deleteWidget` (kể cả thay đổi width, height và tọa độ x, y).
   - Test 4: Kiểm tra export và import Theme JSON toàn vẹn.
2. **Chạy test tự động:**
   ```bash
   npm test
   ```
   *Yêu cầu:* 100% test cases PASS (ít nhất 20/20 tests).
3. **Kiểm tra TypeScript & Build:**
   ```bash
   npm run build
   ```
   *Yêu cầu:* 0 lỗi Type checking, build thành công sạch sẽ.

### Manual Verification
1. **Kiểm tra Logo Dropbox:** Nhấp vào Logo DailyPlan -> menu mở ra mượt mà với 5 mục tùy chọn kèm icon vector `lucide-react`.
2. **Kiểm tra Bật Chế độ Sửa:** Nhấp "Chế độ Chỉnh sửa Giao diện" -> banner xuất hiện, các ô lịch hiện viền hover inspectable.
3. **Kiểm tra Kéo Thả Di Chuyển:** Giữ chuột vào thanh Drag Bar trên widget nổi và kéo khắp màn hình -> widget di chuyển mượt mà tới vị trí mong muốn.
4. **Kiểm tra Kéo Co Giãn Chiều Rộng & Chiều Dài:**
   - Giữ chuột vào chốt góc `.widget-resize-se` và kéo theo đường chéo -> widget mở rộng cả bề ngang lẫn bề dọc.
   - Giữ chuột vào chốt cạnh dưới `.widget-resize-s` và kéo xuống -> widget dài ra theo chiều dọc.
   - Giữ chuột vào chốt cạnh phải `.widget-resize-e` và kéo sang phải -> widget rộng ra theo chiều ngang.
   - Kiểm tra hai thanh trượt Width và Height trong Inspector Drawer cập nhật số đo đồng thời.
5. **Kiểm tra Nguồn Hoạt Ảnh Ngoài:** Dán link GIF bất kỳ hoặc bấm nút link mẫu -> hình ảnh động phát mượt mà và co giãn vừa vặn bên trong khung hộp.
6. **Kiểm tra Tải File Lên:** Tải một file ảnh từ máy tính -> xem trước lập tức hiển thị trên widget.
7. **Kiểm tra Chuyển Vị Trí Ghim:** Đổi sang "Ghim Vào Thẻ Ngày (Chủ Nhật)" -> widget tự động chuyển vào cột Chủ Nhật.
8. **Kiểm tra Bảng Tuần Sạch Sẽ:** Các ô ngày không còn khối ô trống hoạt họa cồng kềnh, các dòng việc hiển thị thanh thoát.
9. **Kiểm tra Thoát & Lưu:** Nhấp "Thoát Chế Độ Sửa" -> các viền inspectable, thanh kéo và chốt resize ẩn đi, widget hiển thị tinh tế trên giao diện.

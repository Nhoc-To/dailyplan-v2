export type DrawerTabType = 'themes' | 'geometry' | 'elements' | 'typography' | 'data';

export const CONTROL_SEARCH_INDEX: Array<{ label: string; keywords: string; tab: DrawerTabType; expandAdv?: boolean }> = [
  { label: 'Bảng màu toàn cục (7 HEX)', keywords: 'theme custom hex màu chữ viền nền app card header accent wcag', tab: 'themes' },
  { label: 'Kiểu nền Gradient & Chất liệu thẻ', keywords: 'gradient solid glass kính mờ phẳng surface', tab: 'themes' },
  { label: 'Mẫu màu khởi điểm (7 bộ)', keywords: 'preset cyber nordic morandi sepia forest dracula solarized sáng tối', tab: 'themes' },
  { label: 'Bộ giao diện đã lưu', keywords: 'profile lưu đổi tên cập nhật bộ giao diện cá nhân', tab: 'themes' },
  { label: 'Bộ màu hài hòa', keywords: 'seed harmonic palette màu sắc lĩnh vực', tab: 'themes' },
  { label: 'Bo góc thẻ', keywords: 'radius bo góc vuông linear macos', tab: 'geometry' },
  { label: 'Mật độ hàng', keywords: 'density mật độ gọn thoáng row height', tab: 'geometry' },
  { label: 'Ẩn/Hiện khối giao diện', keywords: 'visibility ẩn hiện thanh công thức footer sort chấm', tab: 'geometry' },
  { label: 'Màu nhóm ngày (T2..CN / Gấp)', keywords: 'ngày thứ màu nhóm day accent', tab: 'geometry', expandAdv: true },
  { label: 'Dạ quang & Màu lịch học', keywords: 'glow tỏa sáng hôm nay tkb theory practice online', tab: 'geometry', expandAdv: true },
  { label: 'Độ đậm đường kẻ lưới & Lịch giờ/Năm', keywords: 'gridline lưới border gap gantt schedule yearly', tab: 'geometry', expandAdv: true },
  { label: 'Chọn từng khối giao diện', keywords: 'element phần tử inspect chọn khối header menubar card gantt bento', tab: 'elements' },
  { label: 'Font Tiếng Việt & Cỡ chữ', keywords: 'font chữ tiếng việt inter lexend be vietnam size', tab: 'typography' },
  { label: 'Phông chữ số & giờ', keywords: 'mono monospace jetbrains fira consolas', tab: 'typography' },
  { label: 'Thông báo & Nhắc lịch', keywords: 'thông báo notification curfew tray phút nhắc', tab: 'data' },
  { label: 'Thư mục sao lưu', keywords: 'backup thư mục folder sao lưu', tab: 'data' },
  { label: 'Mốc Tuần 1 & Học kỳ', keywords: 'tuần học kỳ ngày bắt đầu tuần năm ISO 52 53', tab: 'data' },
  { label: 'Xuất PDF / CSV / Excel / Lịch', keywords: 'pdf csv excel ics export import json', tab: 'data' },
];

export const CANONICAL_PRESETS = [
  { key: 'cyber-slate' as const, aliases: ['cyber-slate', 'dark', 'cyberpunk'], name: 'Cyber Slate (Chuẩn)', desc: 'Đen tuyền Slate Pro tối ưu tương phản' },
  { key: 'nordic-snow' as const, aliases: ['nordic-snow', 'nordic'], name: 'Nordic Snow', desc: 'Băng tuyết Bắc Âu, sáng tinh khôi' },
  { key: 'morandi-pastel' as const, aliases: ['morandi-pastel', 'pastel'], name: 'Morandi Pastel', desc: 'Dịu mắt, thanh lịch nhẹ nhàng' },
  { key: 'warm-sepia' as const, aliases: ['warm-sepia', 'sepia'], name: 'Warm Sepia', desc: 'Nâu giấy cổ điển, ấm cúng' },
  { key: 'forest-zen' as const, aliases: ['forest-zen', 'forest'], name: 'Forest Zen', desc: 'Xanh rêu trầm ấm tĩnh lặng' },
  { key: 'dracula-pro' as const, aliases: ['dracula-pro', 'dracula'], name: 'Dracula Pro', desc: 'Pastel tím khói chuyên nghiệp' },
  { key: 'solarized-light' as const, aliases: ['solarized-light'], name: 'Solarized Light', desc: 'Vàng kem dịu êm chuẩn lập trình' },
];

export const VIETNAMESE_FONTS = [
  { name: 'Be Vietnam Pro', desc: 'Chuyên biệt cho tiếng Việt hiện đại', category: 'Geometric Sans' },
  { name: 'Inter', desc: 'Chuẩn giao diện quốc tế, sắc nét', category: 'Neutral Sans' },
  { name: 'Lexend', desc: 'Tối ưu tốc độ đọc và khả năng tập trung', category: 'Reading Focus' },
  { name: 'JetBrains Mono', desc: 'Đơn cách cho kỹ thuật & số liệu', category: 'Monospace' },
];

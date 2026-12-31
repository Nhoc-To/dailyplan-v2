import { app, BrowserWindow, Menu, MenuItemConstructorOptions } from 'electron';

export function buildApplicationMenu(window: BrowserWindow): Menu {
  const isMac = process.platform === 'darwin';

  const template: MenuItemConstructorOptions[] = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' as const },
              { type: 'separator' as const },
              { role: 'services' as const },
              { type: 'separator' as const },
              { role: 'hide' as const },
              { role: 'hideOthers' as const },
              { role: 'unhide' as const },
              { type: 'separator' as const },
              { role: 'quit' as const },
            ],
          },
        ]
      : []),
    {
      label: 'Tệp',
      submenu: [
        { label: 'Xuất bản in (PDF)...', accelerator: 'CmdOrCtrl+P', click: () => window.webContents.send('menu:trigger', 'pdf') },
        { label: 'Xuất bảng tính Excel (.xlsx - Tuần này)', click: () => window.webContents.send('menu:trigger', 'export-xlsx-week') },
        { label: 'Xuất bảng tính Excel (.xlsx - Toàn bộ)', click: () => window.webContents.send('menu:trigger', 'export-xlsx-all') },
        { label: 'Xuất lịch iCalendar (.ics - Tuần này)', click: () => window.webContents.send('menu:trigger', 'export-ics-week') },
        { label: 'Xuất lịch iCalendar (.ics - Toàn bộ)', click: () => window.webContents.send('menu:trigger', 'export-ics-all') },
        { type: 'separator' },
        { label: 'Lưu nhanh dữ liệu', accelerator: 'CmdOrCtrl+S', click: () => window.webContents.send('menu:trigger', 'manual-save') },
        { label: 'Sao lưu toàn bộ dữ liệu (JSON)...', accelerator: 'CmdOrCtrl+Shift+S', click: () => window.webContents.send('menu:trigger', 'backup-export') },
        { label: 'Nạp dữ liệu sao lưu (JSON)...', accelerator: 'CmdOrCtrl+O', click: () => window.webContents.send('menu:trigger', 'backup-import') },
        { type: 'separator' },
        isMac ? { role: 'close' } : { role: 'quit', label: 'Thoát ứng dụng' },
      ],
    },
    {
      label: 'Chỉnh sửa',
      submenu: [
        { role: 'undo', label: 'Hoàn tác' },
        { role: 'redo', label: 'Làm lại' },
        { type: 'separator' },
        { role: 'cut', label: 'Cắt' },
        { role: 'copy', label: 'Sao chép' },
        { role: 'paste', label: 'Dán' },
        { role: 'selectAll', label: 'Chọn tất cả' },
        { type: 'separator' },
        { label: 'Xóa các công việc đã chọn', click: () => window.webContents.send('menu:trigger', 'delete-selected') },
        { label: 'Bỏ chọn các công việc', click: () => window.webContents.send('menu:trigger', 'clear-selection') },
        { label: 'Bỏ đánh dấu hoàn thành tuần', click: () => window.webContents.send('menu:trigger', 'reset-checkboxes') },
      ],
    },
    {
      label: 'Màn hình',
      submenu: [
        { label: 'Lịch tuần', accelerator: 'Alt+1', click: () => window.webContents.send('menu:navigate', 'weekly') },
        { label: 'Lịch theo giờ', accelerator: 'Alt+2', click: () => window.webContents.send('menu:navigate', 'gantt') },
        { label: 'Thời khóa biểu', accelerator: 'Alt+3', click: () => window.webContents.send('menu:navigate', 'schedule') },
        { label: 'Mục tiêu năm', accelerator: 'Alt+4', click: () => window.webContents.send('menu:navigate', 'yearly') },
        { label: 'Báo cáo tiến độ', accelerator: 'Alt+5', click: () => window.webContents.send('menu:navigate', 'analytics') },
      ],
    },
    {
      label: 'Giao diện',
      submenu: [
        { label: 'Tùy chỉnh giao diện', accelerator: 'F2', click: () => window.webContents.send('menu:trigger', 'toggle-lms') },
        { label: 'Thu gọn / Mở rộng thanh định dạng & nhập nhanh', accelerator: 'CmdOrCtrl+F1', click: () => window.webContents.send('menu:trigger', 'toggle-compact-header') },
        { label: 'Chuyển đổi Giao diện Sáng / Tối', accelerator: 'CmdOrCtrl+T', click: () => window.webContents.send('menu:trigger', 'toggle-theme') },
        { label: 'Khôi phục giao diện gốc mặc định', click: () => window.webContents.send('menu:trigger', 'reset-appearance') },
        { type: 'separator' },
        { role: 'reload', label: 'Tải lại trang' },
        { role: 'forceReload', label: 'Tải lại bắt buộc' },
        { role: 'toggleDevTools', label: 'Công cụ phát triển (DevTools)' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Thu phóng mặc định' },
        { role: 'zoomIn', label: 'Phóng to' },
        { role: 'zoomOut', label: 'Thu nhỏ' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Toàn màn hình' },
      ],
    },
    {
      role: 'help',
      label: 'Trợ giúp',
      submenu: [
        { label: 'Tài liệu phím tắt & Hướng dẫn', click: () => window.webContents.send('menu:trigger', 'help-shortcuts') },
        { type: 'separator' },
        { label: 'Về DailyPlan V2...', click: () => window.webContents.send('menu:trigger', 'about') },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
}

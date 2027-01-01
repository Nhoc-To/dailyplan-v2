import React from 'react';
import type { BackupStatus } from '../../types/files';
import { Folder, RotateCcw, ShieldAlert, ShieldCheck } from 'lucide-react';

export function BackupControls() {
  const [backup, setBackup] = React.useState<BackupStatus>();
  const updateBackup = React.useCallback(async (action: 'read' | 'retry' | 'select' | 'reset') => {
    const api = window.api;
    if (!api) return;
    try {
      const next = action === 'read' ? await api.backupStatus() :
        action === 'retry' ? await api.retryBackup() : await api.chooseBackupDirectory(action === 'reset');
      setBackup(next);
    } catch (err) {
      setBackup(prev => ({ directory: '', custom: false, ...prev, error: String(err) }));
    }
  }, []);
  React.useEffect(() => { void updateBackup('read'); }, [updateBackup]);

  return <>
    <span className="drawer-section-title">SAO LƯU HẰNG NGÀY</span>
    {!window.api ? <p>Trình duyệt lưu cục bộ. Mở ứng dụng máy tính để sao lưu tự động.</p> :
      <>
        <div className="autosave-status-card" data-error={!!backup?.error} role="status">
          {backup?.error ? <ShieldAlert size={20} aria-hidden="true" /> : <ShieldCheck size={20} aria-hidden="true" />}
          <div className="autosave-info">
            <span className="autosave-title">{backup?.error ? 'Chưa sao lưu được' :
              backup?.lastSuccess ? 'Đã xác minh bản sao' : 'Đang kiểm tra bản sao…'}</span>
            {backup?.lastSuccess && <span className="autosave-desc">Lần gần nhất · {new Date(backup.lastSuccess).toLocaleString('vi-VN')}</span>}
            {backup?.recoveredAreas?.length && !backup.error ? <span className="autosave-desc">
              Bản sao giữ mã lĩnh vực bị thiếu cho {backup.recoveredAreas.join(', ')}. Vào Mục tiêu năm để liên kết lại. Khi khôi phục bản sao, hãy kiểm tra mục “Cần rà soát”.
            </span> : null}
            {backup?.error && <span role="alert">{backup.error}</span>}
          </div>
        </div>
        <div className="backup-path-card" style={{ flexWrap: 'wrap' }}>
          <div className="backup-path-box" title={backup?.directory}>
            <Folder size={14} />
            <span className="backup-path-text">{backup?.directory}</span>
          </div>
          <button type="button" className="btn-select-backup-dir" onClick={() => updateBackup('select')}>Đổi thư mục…</button>
          {backup?.custom && <button type="button" className="control-reset-mini-btn" onClick={() => updateBackup('reset')} title="Dùng thư mục mặc định"><RotateCcw size={11} /></button>}
          {backup?.error && <button type="button" className="btn-select-backup-dir" onClick={() => updateBackup('retry')}>Thử lại</button>}
        </div>
      </>}
  </>;
}

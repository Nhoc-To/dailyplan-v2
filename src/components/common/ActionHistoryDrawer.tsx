import React, { useState, useMemo } from 'react';
import { ActionHistoryEntry } from '../../types/domain';
import {
  History,
  X,
  RotateCcw,
  Trash2,
  PlusCircle,
  CheckCircle2,
  Edit3,
  ArrowRightLeft,
  ArrowUpDown,
  Clock,
  Sparkles,
} from 'lucide-react';

interface ActionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ActionHistoryEntry[];
  onUndoAction: (entry: ActionHistoryEntry) => void;
  onClearHistory: () => void;
}

export const ActionHistoryDrawer: React.FC<ActionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onUndoAction,
  onClearHistory,
}) => {
  const [filter, setFilter] = useState<'all' | 'create' | 'edit' | 'delete'>('all');

  const filteredHistory = useMemo(() => {
    if (filter === 'all') return history;
    if (filter === 'create') return history.filter(h => h.actionType === 'create' || h.actionType === 'toggle_complete');
    if (filter === 'edit') return history.filter(h => h.actionType === 'update' || h.actionType === 'move' || h.actionType === 'sort');
    if (filter === 'delete') return history.filter(h => h.actionType === 'delete' || h.actionType === 'batch_delete' || h.actionType === 'clear');
    return history;
  }, [history, filter]);

  if (!isOpen) return null;

  const getActionIcon = (type: ActionHistoryEntry['actionType']) => {
    switch (type) {
      case 'create':
        return <PlusCircle size={13} color="#10b981" />;
      case 'toggle_complete':
        return <CheckCircle2 size={13} color="#059669" />;
      case 'delete':
      case 'batch_delete':
      case 'clear':
        return <Trash2 size={13} color="#ef4444" />;
      case 'move':
        return <ArrowRightLeft size={13} color="#38bdf8" />;
      case 'sort':
        return <ArrowUpDown size={13} color="#c084fc" />;
      case 'update':
      default:
        return <Edit3 size={13} color="#f59e0b" />;
    }
  };

  const getActionBadgeClass = (type: ActionHistoryEntry['actionType']) => {
    switch (type) {
      case 'create':
      case 'toggle_complete':
        return 'badge-success';
      case 'delete':
      case 'batch_delete':
      case 'clear':
        return 'badge-danger';
      case 'move':
        return 'badge-info';
      case 'sort':
        return 'badge-purple';
      case 'update':
      default:
        return 'badge-warning';
    }
  };

  const getActionLabel = (type: ActionHistoryEntry['actionType']) => {
    switch (type) {
      case 'create':
        return 'Thêm mới';
      case 'toggle_complete':
        return 'Hoàn thành';
      case 'delete':
        return 'Xóa công việc';
      case 'batch_delete':
        return 'Xóa hàng loạt';
      case 'clear':
        return 'Xóa tuần';
      case 'move':
        return 'Di chuyển';
      case 'sort':
        return 'Sắp xếp';
      case 'update':
      default:
        return 'Chỉnh sửa';
    }
  };

  return (
    <div className="modal-backdrop-overlay" onClick={onClose}>
      <div
        className="action-history-drawer"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="drawer-header-row">
          <div className="drawer-title-group">
            <div className="drawer-title-icon-wrap">
              <History size={16} color="#0284c7" />
            </div>
            <div>
              <h3 className="drawer-title">Nhật Ký Thao Tác</h3>
              <span className="drawer-sub-hint">Theo dõi & hoàn tác các thay đổi gần nhất</span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {history.length > 0 && (
              <button
                type="button"
                className="btn-drawer-clear"
                onClick={onClearHistory}
                title="Xóa toàn bộ nhật ký thao tác"
              >
                <Trash2 size={12} />
                <span>Xóa lịch sử</span>
              </button>
            )}
            <button
              type="button"
              className="btn-drawer-close"
              onClick={onClose}
              title="Đóng (Esc)"
              aria-label="Đóng bảng lịch sử"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        {history.length > 0 && (
          <div className="drawer-filter-bar">
            <button
              type="button"
              className={`drawer-filter-chip ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Tất cả ({history.length})
            </button>
            <button
              type="button"
              className={`drawer-filter-chip ${filter === 'create' ? 'active' : ''}`}
              onClick={() => setFilter('create')}
            >
              Thêm & Hoàn thành
            </button>
            <button
              type="button"
              className={`drawer-filter-chip ${filter === 'edit' ? 'active' : ''}`}
              onClick={() => setFilter('edit')}
            >
              Chỉnh sửa
            </button>
            <button
              type="button"
              className={`drawer-filter-chip ${filter === 'delete' ? 'active' : ''}`}
              onClick={() => setFilter('delete')}
            >
              Đã xóa
            </button>
          </div>
        )}

        {/* Action List with Timeline */}
        <div className="drawer-body-scroll">
          {filteredHistory.length === 0 ? (
            <div className="drawer-empty-state">
              <div className="drawer-empty-icon-glow">
                <Sparkles size={28} color="#38bdf8" />
              </div>
              <p className="empty-title">
                {history.length === 0 ? 'Chưa có thao tác nào gần đây' : 'Không có thao tác thuộc bộ lọc này'}
              </p>
              <p className="empty-sub">
                Mọi hành động thêm mới, sửa, đổi giờ, tick hoàn thành hoặc xóa công việc sẽ được ghi lại tại đây để bạn có thể xem lại và hoàn tác bất kỳ lúc nào.
              </p>
            </div>
          ) : (
            <div className="history-timeline-container">
              <div className="history-timeline-line" />
              <div className="history-timeline-list">
                {filteredHistory.map((item, idx) => (
                  <div key={item.id || idx} className="history-timeline-item">
                    {/* Node Dot on Timeline */}
                    <div className={`history-timeline-node ${getActionBadgeClass(item.actionType)}`}>
                      {getActionIcon(item.actionType)}
                    </div>

                    {/* Card Content */}
                    <div className={`history-timeline-card border-type-${item.actionType}`}>
                      <div className="history-card-header">
                        <div className="history-header-left">
                          <span className={`history-action-tag ${getActionBadgeClass(item.actionType)}`}>
                            {getActionLabel(item.actionType)}
                          </span>
                          <strong className="history-card-title">{item.title}</strong>
                        </div>
                        <div className="history-time-badge">
                          <Clock size={10} />
                          <span>{item.formattedTime}</span>
                        </div>
                      </div>

                      {item.description && (
                        <p className="history-card-desc">{item.description}</p>
                      )}

                      {/* Undo Action Trigger */}
                        <div className="history-card-actions">
                          <button
                            type="button"
                            className="btn-history-undo"
                            onClick={() => onUndoAction(item)}
                            title="Khôi phục lại trạng thái trước đó"
                          >
                            <RotateCcw size={11} />
                            <span>Hoàn tác đến bước này</span>
                          </button>
                        </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

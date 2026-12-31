import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GridTask, Schedule, Area, Category, NavigationTabType } from '../../types/domain';
import { Search, Command, ArrowRight } from 'lucide-react';
import { PaletteItem, buildSystemCommands, filterPaletteItems } from './commandPaletteItems';

export interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: GridTask[];
  schedules: Schedule[];
  areas: Area[];
  categories: Category[];
  currentTheme: 'dark' | 'light';
  onSelectTask?: (task: GridTask) => void;
  onNavigateTab: (tab: NavigationTabType, target?: string) => void;
  onToggleTheme: () => void;
  onOpenAppearance: () => void;
  onOpenPdf: () => void;
  onExportBackup: () => void;
  onImportBackup: () => void;
  onOpenShortcuts?: () => void;
  onExportCsv?: () => void;
  onExportXlsx?: (scope: 'week' | 'all') => void;
  onExportIcs?: (scope: 'week' | 'all') => void;
  onJumpCurrentWeek?: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  tasks,
  schedules,
  areas,
  categories,
  currentTheme,
  onSelectTask,
  onNavigateTab,
  onToggleTheme,
  onOpenAppearance,
  onOpenPdf,
  onExportBackup,
  onImportBackup,
  onOpenShortcuts,
  onExportCsv,
  onExportXlsx,
  onExportIcs,
  onJumpCurrentWeek,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      const dialog = inputRef.current?.closest('dialog');
      dialog?.showModal();
      inputRef.current?.focus();
      return () => dialog?.close();
    }
  }, [isOpen]);

  const systemCommands: PaletteItem[] = useMemo(
    () => buildSystemCommands({
      currentTheme, onNavigateTab, onToggleTheme, onOpenAppearance, onOpenPdf,
      onExportBackup, onImportBackup, onJumpCurrentWeek, onExportXlsx, onExportIcs,
      onExportCsv, onOpenShortcuts, onClose,
    }),
    [currentTheme, onNavigateTab, onToggleTheme, onOpenAppearance, onOpenPdf, onExportBackup, onImportBackup, onJumpCurrentWeek, onExportXlsx, onExportIcs, onExportCsv, onOpenShortcuts, onClose]
  );

  const filteredItems: PaletteItem[] = useMemo(
    () => filterPaletteItems(query, tasks, systemCommands, areas, categories, schedules, onSelectTask, onNavigateTab, onClose),
    [query, tasks, systemCommands, areas, categories, schedules, onSelectTask, onNavigateTab, onClose]
  );

  // Adjust selected index if it exceeds list length
  useEffect(() => {
    if (selectedIndex >= filteredItems.length) {
      setSelectedIndex(Math.max(0, filteredItems.length - 1));
    }
  }, [filteredItems.length, selectedIndex]);

  useEffect(() => {
    listRef.current?.children[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  // Keyboard navigation inside palette
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const current = filteredItems[selectedIndex];
      if (current) {
        current.action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <dialog aria-label="Tìm kiếm và lệnh" onCancel={onClose}
      className="modal-backdrop-overlay command-palette-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        width: '100%', height: '100%', maxWidth: '100%', maxHeight: '100%', border: 0, margin: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.70)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh',
        zIndex: 10000,
        backdropFilter: 'blur(5px)',
      }}
    >
      <div
        className="command-palette-card"
        onClick={e => e.stopPropagation()}
        style={{
          width: '90%',
          maxWidth: '620px',
          background: 'var(--bg-modal, var(--bg-card))',
          color: 'var(--text-main)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '68vh',
        }}
      >
        {/* Search Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 18px',
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--bg-header)',
        }}>
          <Search size={20} color="var(--accent-color, #38bdf8)" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            role="combobox" aria-expanded="true" aria-controls="command-list" aria-label="Tìm việc trong tuần, môn học, mục tiêu và lệnh"
            aria-activedescendant={filteredItems.length ? 'command-' + selectedIndex : undefined}
            placeholder="Việc trong tuần, môn học, mục tiêu hoặc lệnh…"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '1rem',
              color: 'var(--text-main)',
              fontFamily: 'inherit',
            }}
          />
          <kbd style={{
            fontSize: '0.7rem',
            padding: '2px 6px',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: '4px',
            color: 'var(--text-muted)',
          }}>
            ESC
          </kbd>
        </div>

        {/* Hints Bar */}
        <div style={{
          display: 'flex',
          gap: '14px',
          padding: '6px 18px',
          fontSize: '0.72rem',
          color: 'var(--text-muted)',
          background: 'var(--bg-subtle)',
          borderBottom: '1px solid var(--border-color)',
        }}>
          <span><strong style={{ color: 'var(--accent-color, #38bdf8)' }}>&gt;</strong> Lệnh hệ thống</span>
          <span><strong style={{ color: 'var(--color-purple, #c084fc)' }}>@</strong> Lĩnh vực</span>
          <span><strong style={{ color: 'var(--color-green, #22c55e)' }}>:done</strong> Đã xong</span>
          <span><strong style={{ color: 'var(--color-teal, #06b6d4)' }}>:tkb</strong> Thời khóa biểu</span>
        </div>

        {/* Results List */}
        <div
          ref={listRef} id="command-list" role="listbox"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '6px',
          }}
        >
          {filteredItems.length === 0 ? (
            <div style={{
              padding: '36px 18px',
              textAlign: 'center',
              color: 'var(--text-muted, #94a3b8)',
              fontSize: '0.88rem',
            }}>
              Không tìm thấy kết quả nào cho &quot;{query}&quot;
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id} role="option" id={'command-' + idx} aria-selected={isSelected}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: isSelected ? 'color-mix(in srgb, var(--accent-color, #38bdf8) 14%, transparent)' : 'transparent',
                    borderLeft: isSelected ? '3px solid var(--accent-color, #38bdf8)' : '3px solid transparent',
                    transition: 'background 0.1s ease',
                  }}
                >
                  <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                    {item.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '0.88rem',
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? 'var(--accent-color, #38bdf8)' : 'var(--text-main)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div style={{
                        fontSize: '0.74rem',
                        color: 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginTop: '2px',
                      }}>
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                  {item.badge && (
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '10px',
                      background: item.badgeColor ? `${item.badgeColor}22` : 'var(--bg-subtle)',
                      color: item.badgeColor || 'var(--text-muted)',
                      border: `1px solid ${item.badgeColor ? `${item.badgeColor}44` : 'var(--border-color)'}`,
                      flexShrink: 0,
                    }}>
                      {item.badge}
                    </span>
                  )}
                  {isSelected && (
                    <ArrowRight size={14} color="var(--accent-color, #38bdf8)" style={{ flexShrink: 0 }} />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 16px',
          fontSize: '0.72rem',
          color: 'var(--text-muted)',
          background: 'var(--bg-subtle)',
          borderTop: '1px solid var(--border-color)',
        }}>
          <div>
            Dùng phím <kbd style={{ padding: '1px 4px', background: 'var(--bg-hover)', border: '1px solid var(--border-color)', borderRadius: '3px' }}>↑</kbd> <kbd style={{ padding: '1px 4px', background: 'var(--bg-hover)', border: '1px solid var(--border-color)', borderRadius: '3px' }}>↓</kbd> để di chuyển, <kbd style={{ padding: '1px 4px', background: 'var(--bg-hover)', border: '1px solid var(--border-color)', borderRadius: '3px' }}>Enter</kbd> để chọn
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Command size={12} />
            <span>Tìm kiếm và lệnh</span>
          </div>
        </div>
      </div>
    </dialog>
  );
};

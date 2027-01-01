import { NavigationTabType } from '../types/domain';

export type LmsRegionKey =
  | 'menuBar'
  | 'headerBar'
  | 'formulaStrip'
  | 'card'
  | 'urgentBox'
  | 'dayHeader'
  | 'taskRow'
  | 'yearly'
  | 'gantt'
  | 'schedule'
  | 'bento'
  | 'notificationCard';

export type LmsCapabilityKey =
  | 'bgColor'
  | 'textColor'
  | 'borderColor'
  | 'borderWidth'
  | 'borderRadius'
  | 'opacity'
  | 'backdropBlur'
  | 'boxShadow'
  | 'height'
  | 'fontSize';

export interface LmsNumericRange {
  min: number;
  max: number;
  defaultVal: number;
}

export interface LmsRegionConfig {
  key: LmsRegionKey;
  label: string;
  shortLabel: string;
  preferredTab: NavigationTabType | null;
  capabilities: LmsCapabilityKey[];
  heightRange?: LmsNumericRange;
  fontSizeRange?: LmsNumericRange;
}

export const LMS_REGION_CONFIGS: Record<LmsRegionKey, LmsRegionConfig> = {
  menuBar: {
    key: 'menuBar',
    label: 'Thanh menu trên',
    shortLabel: 'Thanh menu trên',
    preferredTab: null,
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'height', 'opacity'],
    heightRange: { min: 26, max: 44, defaultVal: 32 },
  },
  headerBar: {
    key: 'headerBar',
    label: 'Thanh điều hướng',
    shortLabel: 'Thanh điều hướng',
    preferredTab: null,
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'height', 'opacity'],
    heightRange: { min: 34, max: 56, defaultVal: 40 },
  },
  formulaStrip: {
    key: 'formulaStrip',
    label: 'Thanh định dạng & nhập nhanh',
    shortLabel: 'Thanh nhập nhanh',
    preferredTab: 'weekly',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'height', 'opacity'],
    heightRange: { min: 30, max: 52, defaultVal: 38 },
  },
  card: {
    key: 'card',
    label: 'Thẻ ngày',
    shortLabel: 'Thẻ ngày',
    preferredTab: 'weekly',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'borderRadius', 'opacity', 'backdropBlur', 'boxShadow'],
  },
  urgentBox: {
    key: 'urgentBox',
    label: 'Ô việc gấp',
    shortLabel: 'Ô việc gấp',
    preferredTab: 'weekly',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'borderRadius', 'opacity', 'backdropBlur', 'boxShadow'],
  },
  dayHeader: {
    key: 'dayHeader',
    label: 'Tiêu đề ngày',
    shortLabel: 'Tiêu đề ngày',
    preferredTab: 'weekly',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'opacity'],
  },
  taskRow: {
    key: 'taskRow',
    label: 'Dòng công việc',
    shortLabel: 'Dòng công việc',
    preferredTab: 'weekly',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'height', 'fontSize', 'opacity'],
    heightRange: { min: 22, max: 44, defaultVal: 28 },
    fontSizeRange: { min: 10, max: 16, defaultVal: 12 },
  },
  yearly: {
    key: 'yearly',
    label: 'Mục tiêu năm',
    shortLabel: 'Mục tiêu năm',
    preferredTab: 'yearly',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'borderRadius', 'opacity', 'backdropBlur', 'boxShadow'],
  },
  gantt: {
    key: 'gantt',
    label: 'Lịch theo giờ',
    shortLabel: 'Lịch theo giờ',
    preferredTab: 'gantt',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderRadius', 'opacity', 'backdropBlur', 'boxShadow'],
  },
  schedule: {
    key: 'schedule',
    label: 'Thời khóa biểu',
    shortLabel: 'Thời khóa biểu',
    preferredTab: 'schedule',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'borderRadius', 'opacity', 'backdropBlur', 'boxShadow'],
  },
  bento: {
    key: 'bento',
    label: 'Thẻ báo cáo',
    shortLabel: 'Thẻ báo cáo',
    preferredTab: 'analytics',
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderWidth', 'borderRadius', 'opacity', 'backdropBlur', 'boxShadow'],
  },
  notificationCard: {
    key: 'notificationCard',
    label: 'Thẻ thông báo',
    shortLabel: 'Thẻ thông báo',
    preferredTab: null,
    capabilities: ['bgColor', 'textColor', 'borderColor', 'borderRadius', 'fontSize', 'opacity', 'backdropBlur'],
    fontSizeRange: { min: 11, max: 16, defaultVal: 13 },
  },
};

export const LMS_INSPECT_LABELS: Record<string, string> = Object.fromEntries(
  Object.values(LMS_REGION_CONFIGS).map(cfg => [cfg.key, cfg.label])
);

export function getLmsRegionConfig(key: string): LmsRegionConfig {
  return LMS_REGION_CONFIGS[key as LmsRegionKey] || LMS_REGION_CONFIGS.card;
}

export function supportsLmsCapability(regionKey: string, cap: LmsCapabilityKey): boolean {
  return getLmsRegionConfig(regionKey).capabilities.includes(cap);
}

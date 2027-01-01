export type BackupStatus = {
  directory: string;
  custom: boolean;
  lastSuccess?: string;
  recoveredAreas?: string[];
  error?: string;
};

export type ExportFile = { format: 'json' } |
  { format: 'csv' | 'ics'; content: string; week?: boolean } |
  { format: 'xlsx'; content: Uint8Array; week?: boolean };

export type ExportResult = { success: boolean; canceled?: boolean; filePath?: string; error?: string };

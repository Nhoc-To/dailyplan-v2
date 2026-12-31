import { taskHeaders, taskValues } from './taskColumns';
import { GridTask, Category, Area } from '../types/domain';

function escapeCsvCell(value: unknown): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (typeof value === 'string' && /^\s*[=+@-]/.test(str)) return escapeCsvCell("'" + str);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatTasksToCsv(tasks: GridTask[], categories: Category[] = [], areas: Area[] = []): string {
  const toRow = taskValues(categories, areas);
  return '\uFEFF' + [taskHeaders, ...tasks.filter(t => t.title?.trim()).map(toRow)]
    .map(row => row.map(escapeCsvCell).join(',')).join('\r\n');
}

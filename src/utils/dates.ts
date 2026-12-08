const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDateShort(date: Date): string {
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${day} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatDayMonth(date: Date): string {
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

export function formatDateISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getHostLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'official source';
  }
}

export const CATEGORY_LABELS: Record<string, string> = {
  exam: 'Exam',
  admission: 'Admission',
  result: 'Result',
  scholarship: 'Scholarship',
  general: 'General',
};

export const CATEGORY_LABELS_HI: Record<string, string> = {
  exam: 'परीक्षा',
  admission: 'नामांकन',
  result: 'परिणाम',
  scholarship: 'छात्रवृत्ति',
  general: 'सामान्य',
};

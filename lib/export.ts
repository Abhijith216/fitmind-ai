import type { Schedule } from './domain';

// Neutralize spreadsheet formulas while retaining numeric values.
export function csv(rows: (string | number | null)[][]): string {
  return rows
    .map((row) =>
      row
        .map((value) => {
          const text = value === null ? '' : String(value);
          const safe = typeof value === 'string' && /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
          return `"${safe.replaceAll('"', '""')}"`;
        })
        .join(','),
    )
    .join('\r\n');
}
function escapeIcs(text: string): string {
  return text
    .replaceAll('\\', '\\\\')
    .replaceAll('\n', '\\n')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\r', '');
}
export function calendar(schedule: Schedule[], now = new Date()): string {
  const stamp = now
    .toISOString()
    .replaceAll(/[-:]/g, '')
    .replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//FitMind AI//Training Calendar//EN',
    'CALSCALE:GREGORIAN',
  ];
  for (const event of schedule) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeIcs(event.id)}@fitmind.local`,
      `DTSTAMP:${stamp}`,
      event.start_time
        ? `DTSTART:${event.scheduled_date.replaceAll('-', '')}T${event.start_time.replace(':', '')}00`
        : `DTSTART;VALUE=DATE:${event.scheduled_date.replaceAll('-', '')}`,
      ...(event.start_time && event.duration ? [`DURATION:PT${event.duration}M`] : []),
      `SUMMARY:${escapeIcs(event.protocol_name)}`,
      `DESCRIPTION:${escapeIcs(event.notes)}`,
      `STATUS:${event.is_completed ? 'CONFIRMED' : 'TENTATIVE'}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  // RFC 5545: fold by octets without splitting a Unicode code point.
  return (
    lines
      .map((line) => {
        let folded = '',
          count = 0;
        for (const char of line) {
          const bytes = new TextEncoder().encode(char).length;
          if (count + bytes > 73) {
            folded += '\r\n ';
            count = 1;
          }
          folded += char;
          count += bytes;
        }
        return folded;
      })
      .join('\r\n') + '\r\n'
  );
}
export function download(name: string, content: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

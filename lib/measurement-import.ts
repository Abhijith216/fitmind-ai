import { bodyInputSchema } from './domain';
export function parseMeasurementsCsv(source: string) {
  if (source.length > 1_000_000) throw new Error('Use a measurement CSV smaller than 1 MB.');
  const rows: string[][] = [];
  let row: string[] = [],
    cell = '',
    quoted = false;
  const input = source.replace(/^\uFEFF/, '');
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '"') {
      if (quoted && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && input[i + 1] === '\n') i++;
      row.push(cell);
      if (row.some((v) => v.trim())) rows.push(row);
      row = [];
      cell = '';
    } else cell += char;
  }
  if (quoted) throw new Error('The CSV contains an unclosed quoted field.');
  row.push(cell);
  if (row.some((v) => v.trim())) rows.push(row);
  const headers = rows.shift()?.map((h) => h.trim()) || [];
  if (!headers.includes('Date') || !headers.includes('Weight kg'))
    throw new Error('Use the CSV format exported from Progress: Date and Weight kg are required.');
  if (!rows.length || rows.length > 10000)
    throw new Error('Import between 1 and 10,000 measurements.');
  const get = (r: string[], h: string) => r[headers.indexOf(h)]?.trim() || '';
  const number = (r: string[], h: string) => (get(r, h) === '' ? null : Number(get(r, h)));
  const parsed = rows.map((r, i) => {
    const value = bodyInputSchema.safeParse({
      log_date: get(r, 'Date'),
      weight: number(r, 'Weight kg'),
      fat_percentage: number(r, 'Body fat percent'),
      hrv_score: number(r, 'HRV ms'),
      waist: number(r, 'Waist cm'),
      chest: number(r, 'Chest cm'),
      hips: number(r, 'Hips cm'),
      arm: number(r, 'Arm cm'),
      thigh: number(r, 'Thigh cm'),
      resting_hr: number(r, 'Resting heart rate bpm'),
      body_water: number(r, 'Body water percent'),
    });
    if (!value.success)
      throw new Error('CSV row ' + (i + 2) + ': ' + value.error.issues[0].message);
    return value.data;
  });
  if (new Set(parsed.map((p) => p.log_date)).size !== parsed.length)
    throw new Error('The CSV contains duplicate dates. Keep one measurement per day.');
  return parsed;
}

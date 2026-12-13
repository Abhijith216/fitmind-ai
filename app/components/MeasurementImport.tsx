'use client';
import { useUser } from '@/app/context/UserContext';
import { AsyncForm, Card, Field } from './UI';
import { parseMeasurementsCsv } from '@/lib/measurement-import';
export default function MeasurementImport() {
  const { mutate } = useUser();
  return (
    <Card title="Import measurement CSV" className="history-panel">
      <p className="muted">
        Import the format exported by Progress. Required headers: Date and Weight kg. Optional
        columns include Body fat percent, HRV ms, Waist cm and other exported dimensions. Dates must
        use YYYY-MM-DD. Matching dates are replaced by the imported row; export a backup first.
      </p>
      <AsyncForm
        success="Measurements imported."
        onSubmit={async (f) => {
          const file = f.get('file');
          if (!(file instanceof File) || !file.size) throw new Error('Choose a measurement CSV.');
          if (file.size > 1_000_000) throw new Error('Use a CSV smaller than 1 MB.');
          const rows = parseMeasurementsCsv(await file.text());
          await mutate((c) => ({
            ...c,
            body: [
              ...c.body.filter((b) => !rows.some((r) => r.log_date === b.log_date)),
              ...rows.map((r) => ({
                ...r,
                id: c.body.find((b) => b.log_date === r.log_date)?.id || crypto.randomUUID(),
              })),
            ],
          }));
        }}
      >
        <Field label="Measurement CSV file">
          <input name="file" type="file" accept=".csv,text/csv" required />
        </Field>
        <button type="submit">Import CSV measurements</button>
      </AsyncForm>
    </Card>
  );
}

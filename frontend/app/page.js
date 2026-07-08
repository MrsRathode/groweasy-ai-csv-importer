"use client";

import { useState } from "react";
import Papa from "papaparse";
import Dropzone from "@/components/Dropzone";
import DataTable from "@/components/DataTable";
import { importCsv, retryRows } from "@/lib/api";
import { downloadAsCsv, downloadAsJson } from "@/lib/download";

const STEP = {
  UPLOAD: "upload",
  PREVIEW: "preview",
  PROCESSING: "processing",
  RESULT: "result",
};

export default function Home() {
  const [step, setStep] = useState(STEP.UPLOAD);
  const [file, setFile] = useState(null);
  const [previewColumns, setPreviewColumns] = useState([]);
  const [previewRows, setPreviewRows] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isRetrying, setIsRetrying] = useState(false);

  function handleFileSelected(selectedFile) {
    setError(null);
    setFile(selectedFile);

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      preview: 200, // don't choke the browser on huge files, this is just a preview
      complete: (results) => {
        setPreviewColumns(results.meta.fields || []);
        setPreviewRows(results.data);
        setStep(STEP.PREVIEW);
      },
      error: (err) => setError(`Could not read CSV: ${err.message}`),
    });
  }

  async function handleConfirm() {
    setStep(STEP.PROCESSING);
    setError(null);
    try {
      const data = await importCsv(file);
      setResult(data);
      setStep(STEP.RESULT);
    } catch (err) {
      setError(err.message);
      setStep(STEP.PREVIEW);
    }
  }

  async function handleRetryFailedBatches() {
    if (!result) return;
    const rowsToRetry = result.skipped
      .filter((s) => s.reason === "AI batch processing failed" && s.raw)
      .map((s) => s.raw);

    if (rowsToRetry.length === 0) return;

    setIsRetrying(true);
    setError(null);
    try {
      const retryResult = await retryRows(rowsToRetry);

      // Merge: newly imported records get added, and only the rows that
      // failed again (or were genuinely dropped) stay in the skipped list.
      const stillSkippedRaws = new Set(retryResult.skipped.map((s) => JSON.stringify(s.raw)));
      const remainingOriginalSkips = result.skipped.filter(
        (s) => s.reason !== "AI batch processing failed" || !stillSkippedRaws.has(JSON.stringify(s.raw))
      );

      const mergedImported = [...result.imported, ...retryResult.imported];
      const mergedSkipped = [...remainingOriginalSkips, ...retryResult.skipped];

      setResult({
        ...result,
        imported: mergedImported,
        skipped: mergedSkipped,
        totalImported: mergedImported.length,
        totalSkipped: mergedSkipped.length,
        failedBatches: retryResult.failedBatches,
      });
    } catch (err) {
      setError(`Retry failed: ${err.message}`);
    } finally {
      setIsRetrying(false);
    }
  }

  function handleReset() {
    setFile(null);
    setPreviewColumns([]);
    setPreviewRows([]);
    setResult(null);
    setError(null);
    setStep(STEP.UPLOAD);
  }

  const resultColumns = [
    "created_at",
    "name",
    "email",
    "country_code",
    "mobile_without_country_code",
    "company",
    "city",
    "state",
    "country",
    "lead_owner",
    "crm_status",
    "crm_note",
    "data_source",
    "possession_time",
    "description",
  ];

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <header className="mb-10 flex items-center justify-between">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-amber-400">GrowEasy</p>
          <h1 className="mt-1 font-display text-2xl text-slate-100">CSV → CRM Importer</h1>
        </div>
        <StepIndicator step={step} />
      </header>

      {error && (
        <div className="mb-6 rounded-lg border border-coral-400/40 bg-coral-400/10 px-4 py-3 text-sm text-coral-400">
          {error}
        </div>
      )}

      {step === STEP.UPLOAD && <Dropzone onFileSelected={handleFileSelected} />}

      {step === STEP.PREVIEW && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm text-slate-200">
                Preview — <span className="text-slate-500">{file?.name}</span>
              </h2>
              <p className="text-xs text-slate-500">
                Showing first {previewRows.length} rows. No AI has run yet.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="rounded-lg border border-ink-700 px-4 py-2 text-xs text-slate-400 hover:bg-ink-800"
              >
                Choose different file
              </button>
              <button
                onClick={handleConfirm}
                className="rounded-lg bg-amber-400 px-5 py-2 text-xs font-semibold text-ink-950 hover:bg-amber-500"
              >
                Confirm &amp; Import
              </button>
            </div>
          </div>
          <DataTable columns={previewColumns} rows={previewRows} />
        </section>
      )}

      {step === STEP.PROCESSING && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-ink-700 bg-ink-900/40 py-24">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-2 border-ink-700 border-t-amber-400" />
          <p className="font-display text-sm text-slate-300">Mapping fields with AI…</p>
          <p className="mt-1 text-xs text-slate-500">This can take a moment for larger files.</p>
        </div>
      )}

      {step === STEP.RESULT && result && (
        <section>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard label="Total Rows" value={result.totalRows} accent="text-slate-200" />
            <StatCard label="Imported" value={result.totalImported} accent="text-mint-400" />
            <StatCard label="Skipped" value={result.totalSkipped} accent="text-coral-400" />
          </div>

          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-sm text-slate-200">Imported CRM records</h2>
              {result.imported.length > 0 && (
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadAsCsv(result.imported, resultColumns)}
                    className="rounded-lg border border-ink-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-ink-800"
                  >
                    Download CSV
                  </button>
                  <button
                    onClick={() => downloadAsJson(result.imported)}
                    className="rounded-lg border border-ink-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-ink-800"
                  >
                    Download JSON
                  </button>
                </div>
              )}
            </div>
            <DataTable columns={resultColumns} rows={result.imported} emptyLabel="No records imported" />
          </div>

          {result.totalSkipped > 0 && (
            <div className="mb-8">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-sm text-slate-200">Skipped rows</h2>
                {result.skipped.some((s) => s.reason === "AI batch processing failed") && (
                  <button
                    onClick={handleRetryFailedBatches}
                    disabled={isRetrying}
                    className="rounded-lg border border-amber-400/40 px-3 py-1.5 text-xs text-amber-400 hover:bg-amber-400/10 disabled:opacity-50"
                  >
                    {isRetrying ? "Retrying…" : "Retry failed batches"}
                  </button>
                )}
              </div>
              <DataTable
                columns={["reason", "raw"]}
                rows={result.skipped.map((s) => ({ reason: s.reason, raw: JSON.stringify(s.raw) }))}
                emptyLabel="Nothing skipped"
              />
            </div>
          )}

          <button
            onClick={handleReset}
            className="rounded-lg border border-ink-700 px-5 py-2 text-xs text-slate-300 hover:bg-ink-800"
          >
            Import another file
          </button>
        </section>
      )}
    </main>
  );
}

function StepIndicator({ step }) {
  const steps = [STEP.UPLOAD, STEP.PREVIEW, STEP.PROCESSING, STEP.RESULT];
  const labels = { upload: "Upload", preview: "Preview", processing: "Processing", result: "Result" };
  return (
    <div className="flex items-center gap-2 font-display text-[10px] uppercase tracking-wider text-slate-500">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <span className={s === step ? "text-amber-400" : ""}>{labels[s]}</span>
          {i < steps.length - 1 && <span className="text-ink-700">/</span>}
        </div>
      ))}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="rounded-xl border border-ink-700 bg-ink-900/40 px-5 py-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 font-display text-2xl ${accent}`}>{value}</p>
    </div>
  );
}

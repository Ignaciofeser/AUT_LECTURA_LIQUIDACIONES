import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { UploadZone } from './components/UploadZone';
import { ResultsList } from './components/ResultsList';
import type { DocumentoProcesado } from './types';

// No initial mock data


function App() {
  const [files, setFiles] = useState<File[]>([]);
  const [webhookUrl, setWebhookUrl] = useState('/webhook/procesar');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<DocumentoProcesado[] | null>(null);
  const [view, setView] = useState<'upload' | 'results'>('upload');
  const [error, setError] = useState<string | null>(null);
  const [fileUrls, setFileUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    // Generate object URLs for the current files list
    const newUrls: Record<string, string> = {};
    files.forEach((file) => {
      newUrls[file.name] = URL.createObjectURL(file);
    });
    setFileUrls(newUrls);

    // Cleanup function to revoke old object URLs
    return () => {
      Object.values(newUrls).forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [files]);

  const handleProcess = async (selectedFiles: File[]) => {
    setFiles(selectedFiles);

    setError(null);
    setLoading(true);
    setResults(null);

    if (selectedFiles.length === 0) {
      setError('Por favor, agregue al menos un archivo PDF.');
      setLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      selectedFiles.forEach((file, index) => {
        formData.append('file' + index, file);
      });

      const response = await fetch(webhookUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const text = await response.text();
      if (!text.trim()) {
        throw new Error('El webhook de n8n respondió con un cuerpo vacío. Asegúrese de que su flujo de n8n devuelva los datos de liquidación extraídos en formato JSON.');
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw new Error('La respuesta de n8n no es un JSON válido. Verifique el formato de salida en su flujo.');
      }

      const parsedResults = (Array.isArray(data) ? data : [data]).filter(
        (item) => item && typeof item === 'object' && 'documento_procesado' in item
      );

      if (parsedResults.length === 0) {
        throw new Error('El JSON devuelto por n8n no contiene documentos válidos. Asegúrese de que el flujo devuelva al menos un objeto con la propiedad "documento_procesado".');
      }

      setResults(parsedResults);
      setView('results');
    } catch (err: any) {
      setError(`Error al conectar con el webhook de n8n: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };



  const handleDeleteResult = (indexToDelete: number) => {
    if (!results) return;
    const nextResults = results.filter((_, idx) => idx !== indexToDelete);
    if (nextResults.length === 0) {
      setResults(null);
      setFiles([]);
      setView('upload');
    } else {
      setResults(nextResults);
      const filename = results[indexToDelete].documento_procesado;
      setFiles((prev) => prev.filter((f) => f.name !== filename));
    }
  };

  const handleUpdateResult = (index: number, updated: DocumentoProcesado) => {
    if (!results) return;
    const nextResults = [...results];
    nextResults[index] = updated;
    setResults(nextResults);
  };

  const handleExportJson = () => {
    if (!results) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `lote_sap_comex_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleExportCsv = () => {
    if (!results) return;

    const headers = [
      'Documento Procesado',
      'Estado Final',
      'Motivo',
      'Analisis Previo',
      'N Documento',
      'Sociedad',
      'Ejercicio',
      'Fecha Documento',
      'Periodo',
      'Referencia',
      'Moneda Origen',
      'Importe Origen',
      'Importe Pesos ARS',
      'Tipo Cambio',
      'Cuenta',
      'Gastos Comisiones',
      'IVA',
      'Percepciones Otros',
      'Texto',
      'Asignacion',
      'Contrato Control',
      'Operacion Control',
    ];

    const rows = results.map((r) => {
      const d = r.datos_extraidos.datos;
      return [
        r.documento_procesado,
        r.estado_final,
        r.motivo,
        r.datos_extraidos._analisis_previo,
        d.N_documento,
        d.Sociedad,
        d.Ejercicio,
        d.Fecha_documento,
        d.Periodo,
        d.Referencia,
        d.Moneda_Origen,
        d.Importe_Origen,
        d.Importe_Pesos_ARS,
        d.Tipo_Cambio,
        d.Cuenta,
        d.Gastos_Comisiones,
        d.IVA,
        d.Percepciones_Otros,
        d.Texto,
        d.Asignacion,
        d.Contrato_Control,
        d.Operacion_Control,
      ].map((val) => `"${String(val ?? '').replace(/"/g, '""')}"`);
    });

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodeURI(csvContent));
    downloadAnchor.setAttribute('download', `lote_sap_comex_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };
  const handleResetState = () => {
    setFiles([]);
    setResults(null);
    setError(null);
    setView('upload');
  };
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f5f7] text-slate-700">
      {/* HEADER */}
      <Header
        webhookUrl={webhookUrl}
        setWebhookUrl={setWebhookUrl}
        onGoHome={handleResetState}
      />

      {/* LOADER OVERLAY */}
      {loading && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f4f5f7]/95"
          style={{ backdropFilter: 'blur(5px)' }}
        >
          <div className="relative flex items-center justify-center">
            <div
              className="absolute w-28 h-28 rounded-full animate-ping"
              style={{ border: '1px solid rgba(131,179,156,0.3)' }}
            />
            <svg className="spinner w-12 h-12" viewBox="0 0 50 50">
              <circle
                cx="25"
                cy="25"
                r="20"
                fill="none"
                stroke="url(#sg)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray="100 28"
              />
              <defs>
                <linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#83b39c" />
                  <stop offset="100%" stopColor="#83b39c" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-xl select-none">🤖</div>
          </div>

          <div className="mt-8 text-center space-y-1.5">
            <p className="text-slate-800 font-extrabold text-base tracking-wide">Procesando documentos</p>
            <p className="text-[#5f8d77] text-xs font-semibold animate-pulse">
              Motor OCR e IA en ejecución...
            </p>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 space-y-8">
        <ResultsList
          results={results || []}
          fileUrls={fileUrls}
          view={view}
          onReset={() => setView('upload')}
          onDeleteResult={handleDeleteResult}
          onUpdateResult={handleUpdateResult}
          onExportJson={handleExportJson}
          onExportCsv={handleExportCsv}
          uploadZone={
            <UploadZone
              onProcessFiles={handleProcess}
              hasExistingResults={results !== null && results.length > 0}
              onBackToResults={() => setView('results')}
              error={error}
              setError={setError}
            />
          }
        />
      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t py-6 bg-white" style={{ borderColor: 'rgba(0, 0, 0, 0.04)' }}>
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400 font-semibold">
            © 2026 Grupo Los Lazos · Proyecto IDP — Sistema de Validación COMEX
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[11px] text-slate-400 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Motor OCR Activo
            </span>
            <span className="text-slate-200">|</span>
            <span className="text-[11px] text-slate-400 font-semibold">v1.0.0 (Vite + React + TS)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;

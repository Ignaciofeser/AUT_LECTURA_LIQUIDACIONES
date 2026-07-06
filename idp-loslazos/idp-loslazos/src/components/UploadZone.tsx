import React, { useState, useRef } from 'react';

interface UploadZoneProps {
  onProcessFiles: (files: File[]) => void;
  hasExistingResults: boolean;
  onBackToResults: () => void;
  error: string | null;
  setError: (err: string | null) => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  onProcessFiles,
  hasExistingResults,
  onBackToResults,
  error,
  setError,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processIncomingFiles = (incoming: FileList | File[]) => {
    const pdfs = Array.from(incoming).filter((f) => f.type === 'application/pdf');
    if (pdfs.length === 0) {
      setError('Solo se permiten archivos PDF.');
      return;
    }
    setError(null);
    onProcessFiles(pdfs); // Immediately trigger the n8n extraction flow!
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processIncomingFiles(e.dataTransfer.files);
    }
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processIncomingFiles(e.target.files);
    }
  };

  return (
    <section className="space-y-6">
      {hasExistingResults && (
        <div className="flex justify-start">
          <button
            onClick={onBackToResults}
            className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
          >
            ← Volver a resultados
          </button>
        </div>
      )}

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-slate-200" />
        <span
          className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400 px-3.5 py-1 rounded-full bg-slate-100 border border-slate-200/50"
        >
          Carga de Documentos
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {/* Drag & Drop Area */}
      <div
        id="drop-zone"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="relative cursor-pointer rounded-3xl border-2 border-dashed p-14 text-center transition-all duration-300 bg-white"
        style={{
          borderColor: isDragging ? '#83b39c' : '#cbd5e1',
          boxShadow: isDragging
            ? '0 0 0 4px rgba(131,179,156,0.15), 0 10px 30px rgba(131,179,156,0.08)'
            : '0 8px 30px rgba(0,0,0,0.015)',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          multiple
          className="hidden"
          onChange={onInputChange}
          id="file-input"
        />

        {/* Concentric decorative background circles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl flex items-center justify-center">
          <div className="w-64 h-64 rounded-full absolute border border-slate-100" />
          <div className="w-96 h-96 rounded-full absolute border border-slate-50" />
        </div>

        <div className="relative flex flex-col items-center gap-5">
          <div
            className="p-4 rounded-2xl transition-all duration-300"
            style={{
              background: isDragging ? 'rgba(131,179,156,0.15)' : '#f1f5f9',
              color: isDragging ? '#5f8d77' : '#64748b',
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-12 h-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </div>

          <div className="space-y-1">
            <p
              className="text-base font-bold transition-colors duration-300"
              style={{ color: isDragging ? '#5f8d77' : '#334155' }}
            >
              {isDragging ? 'Suelta el archivo aquí' : 'Arrastrá y soltá tu liquidación PDF aquí'}
            </p>
            <p className="text-xs text-slate-400 font-medium">
              o{' '}
              <span className="underline underline-offset-2 transition-colors duration-200 font-bold" style={{ color: '#83b39c' }}>
                hacé clic para seleccionar
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {['Solo .PDF', 'Procesamiento Inmediato', 'n8n Integrado'].map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 text-[10px] font-bold rounded-md text-slate-500 bg-slate-100 border border-slate-200/50"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div
          className="flex items-center gap-2.5 px-4 py-3 rounded-2xl text-xs font-bold border animate-pulse"
          style={{
            background: '#fef2f2',
            borderColor: '#fca5a5',
            color: '#ef4444',
          }}
        >
          <span>⚠️</span> {error}
        </div>
      )}

    </section>
  );
};

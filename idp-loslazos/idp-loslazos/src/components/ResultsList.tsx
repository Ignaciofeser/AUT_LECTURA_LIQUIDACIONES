import { useState } from 'react';
import type { DocumentoProcesado } from '../types';
import { ResultCard } from './ResultCard';

interface ResultsListProps {
  results: DocumentoProcesado[];
  fileUrls: Record<string, string>;
  view: 'upload' | 'results';
  onReset: () => void;
  onDeleteResult: (index: number) => void;
  onUpdateResult: (index: number, updated: DocumentoProcesado) => void;
  onExportJson: () => void;
  onExportCsv: () => void;
  uploadZone: React.ReactNode;
}

export const ResultsList: React.FC<ResultsListProps> = ({
  results,
  fileUrls,
  view,
  onReset,
  onDeleteResult,
  onUpdateResult,
  onExportJson,
  onExportCsv,
  uploadZone,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'aprobadas' | 'revision'>('all');

  const approvedCount = results.filter((r) => r.estado_final === 'aprobadas').length;
  const reviewCount = results.length - approvedCount;

  // Filter results according to active filter selection
  const filteredResults = results.filter((r) => {
    if (filterStatus === 'all') return true;
    return r.estado_final === filterStatus;
  });

  const toggleFilter = (status: 'aprobadas' | 'revision') => {
    setFilterStatus((prev) => (prev === status ? 'all' : status));
  };

  return (
    <section className="space-y-6 animate-fade-in select-none">
      {/* Title bar + Reset */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Resultados del Lote
          </h2>
          <p className="text-slate-400 text-xs font-semibold mt-1">
            Mostrando {filteredResults.length} de {results.length} {results.length === 1 ? 'documento' : 'documentos'}
          </p>
        </div>
        {results.length > 0 && view !== 'upload' && (
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 bg-white border border-slate-200 text-slate-500 hover:text-[#83b39c] hover:border-[#83b39c] shadow-sm cursor-pointer"
          >
            ← Nuevo lote
          </button>
        )}
      </div>

      {/* Summary statistics bar + Export actions */}
      <div
        className="rounded-3xl p-5 flex flex-wrap items-center gap-4 justify-between bg-white border border-slate-100 shadow-sm"
      >
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400">Resumen Lote</span>
          <div className="flex gap-2.5 flex-wrap">
            
            {/* Filter Approved Button */}
            <button
              onClick={() => toggleFilter('aprobadas')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-bold transition-all cursor-pointer ${
                filterStatus === 'aprobadas'
                  ? 'text-white badge-approved bg-[#83b39c] border-[#83b39c]'
                  : 'bg-[#83b39c]/15 text-[#5f8d77] border-[#83b39c]/20 hover:bg-[#83b39c]/30'
              }`}
            >
              <span>✓</span>
              <span className="text-xs">{approvedCount}</span>
              <span className="text-[9px] uppercase tracking-wider font-extrabold opacity-80">Aprobadas</span>
            </button>

            {/* Filter Revision Button (Red Theme) */}
            <button
              onClick={() => toggleFilter('revision')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-bold transition-all cursor-pointer ${
                filterStatus === 'revision'
                  ? 'text-white badge-review bg-[#e05353] border-[#e05353]'
                  : reviewCount > 0
                  ? 'bg-[#e05353]/15 text-[#e05353] border-[#e05353]/20 hover:bg-[#e05353]/25'
                  : 'text-slate-400 bg-slate-100 border-slate-200/50 hover:bg-slate-200/50'
              }`}
            >
              <span className={filterStatus === 'revision' || reviewCount > 0 ? 'text-[#e05353]/100' : 'text-slate-300'}>
                ⚠
              </span>
              <span className="text-xs">{reviewCount}</span>
              <span className="text-[9px] uppercase tracking-wider font-extrabold opacity-80">Revisión</span>
            </button>

            {/* Total Filter Button */}
            <button
              onClick={() => setFilterStatus('all')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-bold transition-all cursor-pointer ${
                filterStatus === 'all'
                  ? 'text-white bg-slate-600 border-slate-600 shadow-sm'
                  : 'bg-slate-50 text-slate-500 border-slate-200/60 hover:bg-slate-100'
              }`}
            >
              <span className="text-xs">{results.length}</span>
              <span className="text-[9px] uppercase tracking-wider font-extrabold opacity-80">Total</span>
            </button>

          </div>
        </div>

        {/* Export options */}
        {results.length > 0 && (
          <div className="flex gap-2.5">
            <button
              onClick={onExportJson}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              💾 Exportar JSON
            </button>
            <button
              onClick={onExportCsv}
              className="flex items-center gap-1.5 px-4 py-2 text-white rounded-xl text-xs font-bold transition-all cursor-pointer hover:bg-[#5f8d77]"
              style={{ background: '#83b39c' }}
            >
              📊 Exportar CSV
            </button>
          </div>
        )}
      </div>

      {/* Render Document Cards or Upload Zone */}
      <div className="space-y-6">
        {view === 'upload' || results.length === 0 ? (
          uploadZone
        ) : filteredResults.length === 0 ? (
          <div className="soft-card p-12 text-center text-slate-400 text-sm font-semibold">
            No hay documentos en este estado del filtro.
          </div>
        ) : (
          filteredResults.map((r) => {
            // Find its original index in the results array to keep state updates consistent
            const originalIndex = results.findIndex((item) => item.documento_procesado === r.documento_procesado);
            return (
              <ResultCard
                key={r.documento_procesado}
                result={r}
                fileUrl={fileUrls[r.documento_procesado]}
                index={originalIndex !== -1 ? originalIndex : 0}
                onUpdate={(updatedDoc) => onUpdateResult(originalIndex !== -1 ? originalIndex : 0, updatedDoc)}
                onDelete={() => onDeleteResult(originalIndex !== -1 ? originalIndex : 0)}
              />
            );
          })
        )}
      </div>
    </section>
  );
};

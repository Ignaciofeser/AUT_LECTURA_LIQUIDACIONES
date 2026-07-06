import { useState } from 'react';
import type { DocumentoProcesado, DatosSAP } from '../types';

interface ResultCardProps {
  result: DocumentoProcesado;
  fileUrl?: string;
  index: number;
  onUpdate: (updated: DocumentoProcesado) => void;
  onDelete: () => void;
}

const SAP_FIELDS = [
  { key: 'N_documento', label: 'N° Documento', icon: '📄', isNumeric: false },
  { key: 'Sociedad', label: 'Sociedad', icon: '🏢', isNumeric: false },
  { key: 'Ejercicio', label: 'Ejercicio', icon: '📅', isNumeric: false },
  { key: 'Fecha_documento', label: 'Fecha Documento', icon: '📆', isNumeric: false },
  { key: 'Periodo', label: 'Período', icon: '⏱️', isNumeric: false },
  { key: 'Referencia', label: 'Referencia', icon: '🔖', isNumeric: false },
  { key: 'Moneda_Origen', label: 'Moneda Origen', icon: '💱', isNumeric: false },
  { key: 'Importe_Origen', label: 'Importe Origen', icon: '💵', isNumeric: true },
  { key: 'Importe_Pesos_ARS', label: 'Importe Pesos (ARS)', icon: '💰', isNumeric: true },
  { key: 'Tipo_Cambio', label: 'Tipo de Cambio', icon: '📈', isNumeric: true },
  { key: 'Cuenta', label: 'Cuenta', icon: '💳', isNumeric: false },
  { key: 'Gastos_Comisiones', label: 'Gastos / Comisiones', icon: '📊', isNumeric: true },
  { key: 'IVA', label: 'IVA', icon: '🧾', isNumeric: true },
  { key: 'Percepciones_Otros', label: 'Percepciones / Otros', icon: '💸', isNumeric: true },
  { key: 'Texto', label: 'Texto (Banco)', icon: '🏦', isNumeric: false },
  { key: 'Asignacion', label: 'Asignación', icon: '🔗', isNumeric: false },
  { key: 'Contrato_Control', label: 'Contrato Control', icon: '📝', isNumeric: false },
  { key: 'Operacion_Control', label: 'Operación Control', icon: '⚙️', isNumeric: false },
] as const;

const DEFAULT_DATOS: DatosSAP = {
  N_documento: '',
  Sociedad: '',
  Ejercicio: '',
  Fecha_documento: '',
  Periodo: '',
  Referencia: '',
  Moneda_Origen: '',
  Importe_Origen: null,
  Importe_Pesos_ARS: null,
  Tipo_Cambio: null,
  Cuenta: '',
  Gastos_Comisiones: null,
  IVA: null,
  Percepciones_Otros: null,
  Texto: '',
  Asignacion: '',
  Contrato_Control: '',
  Operacion_Control: '',
};

export const ResultCard: React.FC<ResultCardProps> = ({ result, fileUrl, index, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedDatos, setEditedDatos] = useState<DatosSAP>({
    ...DEFAULT_DATOS,
    ...result.datos_extraidos?.datos,
  });
  const [editedEstado, setEditedEstado] = useState(result.estado_final || 'revision');
  const [editedMotivo, setEditedMotivo] = useState(result.motivo || '');

  const [aiOpen, setAiOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const ok = editedEstado === 'aprobadas';

  const handleFieldChange = (key: keyof DatosSAP, value: string) => {
    setEditedDatos((prev) => {
      let parsedValue: any = value;
      const fieldMeta = SAP_FIELDS.find((f) => f.key === key);
      if (fieldMeta && fieldMeta.isNumeric) {
        const num = parseFloat(value);
        parsedValue = isNaN(num) ? null : num;
      }
      return {
        ...prev,
        [key]: parsedValue,
      };
    });
  };

  const handleSave = () => {
    onUpdate({
      ...result,
      estado_final: editedEstado,
      motivo: editedMotivo,
      datos_extraidos: {
        _analisis_previo: result.datos_extraidos?._analisis_previo || '',
        datos: editedDatos,
      },
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedDatos({
      ...DEFAULT_DATOS,
      ...result.datos_extraidos?.datos,
    });
    setEditedEstado(result.estado_final || 'revision');
    setEditedMotivo(result.motivo || '');
    setIsEditing(false);
  };

  const parseNum = (val: any): number => {
    if (val === null || val === undefined || val === '') return 0;
    if (typeof val === 'number') return val;
    const num = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  const fmtValue = (key: keyof DatosSAP, v: any) => {
    if (v === null || v === undefined || v === '') {
      return <span className="text-amber-600/80 italic text-xs font-semibold">Vacío</span>;
    }
    const fieldMeta = SAP_FIELDS.find((f) => f.key === key);
    if (fieldMeta && fieldMeta.isNumeric) {
      const num = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.-]/g, ''));
      if (!isNaN(num)) {
        return num.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
    }
    return String(v);
  };

  const getValidationErrors = (datos: DatosSAP) => {
    const errors: string[] = [];
    SAP_FIELDS.forEach((f) => {
      const v = datos[f.key];
      if (v === null || v === undefined || v === '') {
        errors.push(f.label);
      }
    });
    return errors;
  };

  const validationErrors = getValidationErrors(editedDatos);

  return (
    <div
      className="rounded-3xl overflow-hidden border border-slate-100 bg-white shadow-sm animate-slide-up"
      style={{
        animationDelay: `${index * 0.1}s`,
      }}
    >
      {/* Top indicator color strip */}
      <div
        className="h-1.5 w-full"
        style={{
          background: ok
            ? 'linear-gradient(90deg, transparent, #83b39c, #83b39c, transparent)'
            : 'linear-gradient(90deg, transparent, #e05353, #e05353, transparent)',
        }}
      />

      {/* Header Bar */}
      <div
        className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-50"
        style={{
          background: ok ? 'rgba(131, 179, 156, 0.04)' : 'rgba(224, 83, 83, 0.03)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="p-2.5 rounded-2xl shrink-0"
            style={{
              background: ok ? 'rgba(131, 179, 156, 0.12)' : 'rgba(224, 83, 83, 0.1)',
            }}
          >
            <span style={{ color: ok ? '#5f8d77' : '#e05353' }}>📄</span>
          </div>
          <div>
            <p className="text-slate-800 font-bold text-sm">{result.documento_procesado}</p>
            <p className="text-slate-400 text-xs mt-0.5 font-mono">
              Nro. Documento: {editedDatos.N_documento || '—'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Status badge / selector */}
          {isEditing ? (
            <select
              value={editedEstado}
              onChange={(e) => setEditedEstado(e.target.value as any)}
              className="bg-slate-50 text-xs font-bold text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg focus:outline-none focus:border-[#83b39c]"
            >
              <option value="aprobadas">🟢 Aprobado</option>
              <option value="revision">🟠 Revisión</option>
            </select>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider
                ${
                  ok
                    ? 'badge-approved bg-[#83b39c]/20 text-[#5f8d77]'
                    : 'badge-review bg-[#e05353]/10 text-[#e05353]'
                }`}
            >
              {ok ? '✓ Aprobado' : '⚠ Revisión'}
            </span>
          )}

          {/* Action buttons */}
          {isEditing ? (
            <div className="flex gap-1.5">
              <button
                onClick={handleSave}
                className="px-3.5 py-1 bg-[#83b39c] text-white hover:bg-[#5f8d77] rounded-lg text-xs font-bold transition-all"
              >
                Guardar
              </button>
              <button
                onClick={handleCancel}
                className="px-3.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-lg text-xs font-bold transition-all"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsEditing(true)}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 hover:border-slate-300 text-slate-500 rounded-lg text-xs font-bold transition-all cursor-pointer"
              >
                ✏️ Editar
              </button>
              <button
                onClick={onDelete}
                className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 hover:border-red-300 text-red-500 flex items-center justify-center transition-all cursor-pointer font-bold text-xs"
                title="Eliminar liquidación"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Motif Banner */}
      <div
        className="px-6 py-2.5 flex items-center gap-2.5 text-xs border-b border-slate-50 font-semibold"
        style={{
          background: ok ? 'rgba(131, 179, 156, 0.01)' : 'rgba(224, 83, 83, 0.01)',
          color: ok ? '#5f8d77' : '#e05353',
        }}
      >
        <span className="text-sm shrink-0">{ok ? '✅' : '⚠️'}</span>
        {isEditing ? (
          <input
            type="text"
            value={editedMotivo}
            onChange={(e) => setEditedMotivo(e.target.value)}
            className="bg-slate-50 text-xs px-2 py-0.5 border border-slate-200 rounded focus:outline-none focus:border-teal-500 w-full"
          />
        ) : (
          <span>{editedMotivo}</span>
        )}
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Extracted SAP Data + AI reasoning */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* SAP Unified Grid */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-slate-400 text-xs">📊</span>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                Datos SAP — Campos Extraídos
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {SAP_FIELDS.map((f) => {
                const val = editedDatos[f.key];
                const isEmpty = val === null || val === undefined || val === '';
                const highlight = ['Importe_Pesos_ARS', 'IVA', 'Gastos_Comisiones'].includes(f.key);

                return (
                  <div
                    key={f.key}
                    className={`field-card rounded-2xl p-4 border transition-all ${
                      isEmpty
                        ? 'border-amber-200 bg-amber-50/30'
                        : highlight
                        ? 'border-[#83b39c]/25 bg-slate-50/50'
                        : 'border-slate-100 bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm leading-none">{f.icon}</span>
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">
                          {f.label}
                        </span>
                      </div>
                      {isEmpty && !isEditing && (
                        <span className="text-[8px] font-bold uppercase tracking-wider text-amber-600 bg-amber-100/60 px-1.5 py-0.5 rounded">
                          Falta
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <input
                        type={f.isNumeric ? 'number' : 'text'}
                        step="any"
                        value={val ?? ''}
                        onChange={(e) => handleFieldChange(f.key, e.target.value)}
                        className="bg-white text-xs text-slate-700 border border-slate-200 px-2 py-0.5 rounded w-full focus:outline-none focus:border-[#83b39c] font-bold"
                      />
                    ) : (
                      <div
                        className={`text-xs font-extrabold tabular-nums ${
                          isEmpty
                            ? 'text-amber-700/80'
                            : highlight
                            ? 'text-[#5f8d77] text-sm'
                            : 'text-slate-700'
                        }`}
                      >
                        {fmtValue(f.key, val)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dynamic AI Analysis / Revision Reason Dropdown */}
          <div className="rounded-2xl overflow-hidden border border-slate-100">
            <button
              onClick={() => setAiOpen(!aiOpen)}
              className="w-full flex items-center justify-between px-5 py-3 transition-colors duration-200 bg-slate-50/50 text-slate-600 hover:bg-slate-50"
            >
              <div className={`flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.18em] ${!ok ? 'text-[#e05353]' : 'text-slate-400'}`}>
                {!ok ? (
                  <><span>⚠️</span> Motivo de desvío a Revisión</>
                ) : (
                  <><span className="text-[#83b39c] text-xs">🤖</span> Razonamiento IA — Análisis Previo</>
                )}
              </div>
              <span className={`text-[10px] transition-transform duration-300 ${aiOpen ? 'rotate-180' : ''}`}>
                ▼
              </span>
            </button>
            <div className={`collapsible ${aiOpen ? 'open' : 'closed'}`}>
              <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/20 space-y-4">
                {/* Show validation errors if status is revision */}
                {!ok && (
                  <div className="p-3.5 bg-red-50/50 border border-red-100 rounded-2xl text-xs text-red-700 space-y-1.5 shadow-sm">
                    <p className="font-extrabold flex items-center gap-1.5">
                      <span>❌</span> Campos vacíos detectados para Auditoría SAP:
                    </p>
                    <ul className="list-disc pl-5 font-bold space-y-0.5 text-red-600/90">
                      {validationErrors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <blockquote
                  className="border-l-2 pl-4 text-slate-500 text-xs leading-relaxed italic"
                  style={{ borderColor: ok ? '#83b39c' : '#e05353' }}
                >
                  {result.datos_extraidos?._analisis_previo || 'No hay análisis de IA disponible para este documento.'}
                </blockquote>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: PDF Preview / Simulated Ticket */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6 self-stretch">
          <div className="rounded-2xl border border-slate-100 overflow-hidden bg-slate-50 flex flex-col min-h-[500px] lg:h-[580px] shadow-sm">
            {/* Viewer Header */}
            <div className="px-4 py-2.5 bg-slate-100/80 border-b border-slate-200/50 flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider select-none">
              <span className="flex items-center gap-1.5">
                <span>📄</span> Vista Documento
              </span>

              <div className="flex items-center gap-2">
                {/* Custom zoom controls (Only for Simulated Ticket) */}
                {!fileUrl && (
                  <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200/60">
                    <button
                      onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.15))}
                      className="w-4.5 h-4.5 flex items-center justify-center text-xs hover:bg-slate-100 text-slate-600 rounded transition-colors cursor-pointer font-bold"
                      title="Alejar Zoom"
                    >
                      -
                    </button>
                    <span className="font-mono text-[9px] min-w-[30px] text-center text-slate-500">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      onClick={() => setZoomLevel((z) => Math.min(2.0, z + 0.15))}
                      className="w-4.5 h-4.5 flex items-center justify-center text-xs hover:bg-slate-100 text-slate-600 rounded transition-colors cursor-pointer font-bold"
                      title="Acercar Zoom"
                    >
                      +
                    </button>
                    <button
                      onClick={() => setZoomLevel(1)}
                      className="text-[9px] text-slate-400 hover:text-slate-600 ml-0.5 cursor-pointer"
                      title="Restablecer"
                    >
                      ↺
                    </button>
                  </div>
                )}

                {/* Open PDF in a new tab (Only for Real PDFs) */}
                {fileUrl && (
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200/60 transition-colors text-slate-600 text-[9px] font-extrabold normal-case cursor-pointer"
                    title="Abrir PDF en visor completo"
                  >
                    ↗ Abrir
                  </a>
                )}

                {/* Fullscreen Button */}
                <button
                  onClick={() => setIsFullscreen(true)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-white hover:bg-slate-100 border border-slate-200/60 transition-colors text-slate-600 text-[9px] font-extrabold normal-case cursor-pointer"
                  title="Expandir a pantalla completa"
                >
                  ⛶ Expandir
                </button>

                <span className="text-[9px] uppercase bg-slate-200/85 text-slate-600 px-2 py-0.5 rounded font-extrabold shrink-0">
                  {fileUrl ? 'PDF Real' : 'Simulado'}
                </span>
              </div>
            </div>

            {/* Viewer Body */}
            <div className="flex-1 overflow-auto p-4 bg-slate-100/55 flex flex-col items-center justify-start">
              {fileUrl ? (
                <iframe
                  src={fileUrl}
                  className="w-full h-full rounded-xl border border-slate-200 bg-white"
                  title="Vista Previa de Liquidación PDF"
                />
              ) : (
                /* Simulated Ticket Preview with CSS zoom */
                <div 
                  className="w-full bg-white rounded-xl shadow-sm border border-slate-200/60 p-5 space-y-4 text-slate-700 relative overflow-hidden font-sans border-t-4 transition-all"
                  style={{ 
                    zoom: zoomLevel,
                    borderTopColor: result.documento_procesado.toLowerCase().includes('santander') ? '#e05353' : '#83b39c' 
                  }}
                >
                  {/* Decorative stamp/watermark */}
                  <div className="absolute right-2 top-2 opacity-5 pointer-events-none select-none text-7xl font-bold">
                    {result.documento_procesado.toLowerCase().includes('santander') ? 'SNT' : 'GAL'}
                  </div>

                  {/* Header Row */}
                  <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                    <div>
                      <h4 className="text-xs font-black tracking-tight text-slate-800">
                        {result.documento_procesado.toLowerCase().includes('santander') ? 'BANCO SANTANDER' : 'BANCO GALICIA'}
                      </h4>
                      <p className="text-[9px] font-semibold text-slate-400 mt-0.5">LIQUIDACIÓN DE ORDEN DE PAGO</p>
                    </div>
                    <span className="text-[9px] px-2 py-0.5 bg-slate-100 rounded text-slate-500 font-mono">
                      #{editedDatos.N_documento || 'PENDIENTE'}
                    </span>
                  </div>

                  {/* Document Meta Information */}
                  <div className="space-y-1 text-[10px] text-slate-500 font-semibold border-b pb-3 border-slate-100">
                    <div className="flex justify-between">
                      <span>Sociedad:</span>
                      <span className="text-slate-700 font-bold">{editedDatos.Sociedad || 'Grupo Los Lazos S.A. (Pendiente)'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fecha Operación:</span>
                      <span className="text-slate-700 font-bold">{editedDatos.Fecha_documento || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Referencia Banco:</span>
                      <span className="text-slate-700 font-bold font-mono">{editedDatos.Referencia || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Moneda / Código:</span>
                      <span className="text-slate-700 font-bold">{editedDatos.Moneda_Origen || 'USD'}</span>
                    </div>
                  </div>

                  {/* Settlement Amounts Grid */}
                  <div className="space-y-1.5 py-1">
                    <div className="flex justify-between text-xs font-black text-slate-800">
                      <span>Importe Principal</span>
                      <span>USD {parseNum(editedDatos.Importe_Origen).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-semibold pl-2">
                      <span>Tipo de Cambio Aplicado:</span>
                      <span className="font-mono text-slate-600">${parseNum(editedDatos.Tipo_Cambio).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-slate-700 border-t pt-2 border-dashed border-slate-100">
                      <span>Equivalente en Pesos</span>
                      <span className="font-mono">ARS {parseNum(editedDatos.Importe_Pesos_ARS).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                  </div>

                  {/* Fees breakdown */}
                  <div className="bg-slate-50/80 rounded-xl p-3 space-y-1.5 border border-slate-100 text-[10px] text-slate-500 font-semibold">
                    <div className="flex justify-between">
                      <span>Comisiones por Operación:</span>
                      <span className="font-mono text-slate-700">ARS {parseNum(editedDatos.Gastos_Comisiones).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>I.V.A. Comisión (21%):</span>
                      <span className="font-mono text-slate-700">ARS {parseNum(editedDatos.IVA).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Impuestos / Percepciones:</span>
                      <span className="font-mono text-slate-700">ARS {parseNum(editedDatos.Percepciones_Otros).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                  </div>

                  {/* Final net amount */}
                  <div className="border-t border-slate-100 pt-3 flex justify-between items-center text-xs font-black text-slate-800">
                    <span>Monto Total Debitado</span>
                    <span className="text-[#5f8d77] font-mono text-sm">
                      ARS {(parseNum(editedDatos.Importe_Pesos_ARS) + parseNum(editedDatos.Gastos_Comisiones) + parseNum(editedDatos.IVA) + parseNum(editedDatos.Percepciones_Otros)).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Ticket footer notice */}
                  <div className="text-[8px] text-slate-400 font-semibold text-center italic border-t pt-3 border-dashed border-slate-100 space-y-1">
                    <p>Documento generado digitalmente por Motor de OCR e Inteligencia Artificial.</p>
                    <p className="font-mono">ID: {result.documento_procesado}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Document Modal Overlay */}
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-900/90 backdrop-blur-xs p-4 md:p-8 select-none"
          onClick={() => setIsFullscreen(false)}
        >
          <div
            className="w-full max-w-5xl mx-auto flex-1 bg-[#f4f5f7] rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-800 text-white flex items-center justify-between border-b border-slate-700">
              <div className="flex items-center gap-2">
                <span className="text-lg">📄</span>
                <div>
                  <h3 className="text-sm font-extrabold tracking-tight">{result.documento_procesado}</h3>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">Visor de Liquidación en Pantalla Completa</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {/* Zoom controls for simulated ticket inside modal */}
                {!fileUrl && (
                  <div className="flex items-center gap-2 bg-slate-700/50 px-3 py-1 rounded-xl">
                    <button
                      onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.15))}
                      className="w-6 h-6 rounded bg-slate-600 hover:bg-slate-500 flex items-center justify-center transition-colors cursor-pointer text-white font-bold text-sm"
                    >
                      -
                    </button>
                    <span className="font-mono text-xs text-slate-300 min-w-[36px] text-center">
                      {Math.round(zoomLevel * 100)}%
                    </span>
                    <button
                      onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.15))}
                      className="w-6 h-6 rounded bg-slate-600 hover:bg-slate-500 flex items-center justify-center transition-colors cursor-pointer text-white font-bold text-sm"
                    >
                      +
                    </button>
                    <button
                      onClick={() => setZoomLevel(1)}
                      className="text-[10px] text-slate-400 hover:text-white transition-colors cursor-pointer ml-1"
                    >
                      Reajustar
                    </button>
                  </div>
                )}
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="w-8 h-8 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-white transition-all cursor-pointer font-bold text-xs"
                  title="Cerrar"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-auto p-6 flex justify-center items-start bg-slate-200">
              {fileUrl ? (
                <iframe
                  src={fileUrl}
                  className="w-full h-full rounded-2xl border border-slate-300 bg-white"
                  title="Vista Previa de Liquidación PDF Pantalla Completa"
                />
              ) : (
                /* Simulated Ticket inside modal */
                <div 
                  className="w-full max-w-md bg-white rounded-2xl shadow-md border border-slate-300 p-8 space-y-6 text-slate-700 relative overflow-hidden font-sans border-t-4 transition-all"
                  style={{ 
                    zoom: zoomLevel,
                    borderTopColor: result.documento_procesado.toLowerCase().includes('santander') ? '#e05353' : '#83b39c'
                  }}
                >
                  {/* Decorative stamp/watermark */}
                  <div className="absolute right-4 top-4 opacity-5 pointer-events-none select-none text-8xl font-bold">
                    {result.documento_procesado.toLowerCase().includes('santander') ? 'SNT' : 'GAL'}
                  </div>

                  {/* Header Row */}
                  <div className="flex items-center justify-between border-b pb-4 border-slate-100">
                    <div>
                      <h4 className="text-sm font-black tracking-tight text-slate-800">
                        {result.documento_procesado.toLowerCase().includes('santander') ? 'BANCO SANTANDER' : 'BANCO GALICIA'}
                      </h4>
                      <p className="text-[10px] font-semibold text-slate-400 mt-0.5">LIQUIDACIÓN DE ORDEN DE PAGO</p>
                    </div>
                    <span className="text-xs px-2.5 py-1 bg-slate-100 rounded text-slate-500 font-mono">
                      #{editedDatos.N_documento || 'PENDIENTE'}
                    </span>
                  </div>

                  {/* Document Meta Information */}
                  <div className="space-y-1.5 text-xs text-slate-500 font-semibold border-b pb-4 border-slate-100">
                    <div className="flex justify-between">
                      <span>Sociedad:</span>
                      <span className="text-slate-700 font-bold">{editedDatos.Sociedad || 'Grupo Los Lazos S.A. (Pendiente)'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fecha Operación:</span>
                      <span className="text-slate-700 font-bold">{editedDatos.Fecha_documento || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Referencia Banco:</span>
                      <span className="text-slate-700 font-bold font-mono">{editedDatos.Referencia || '—'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Moneda / Código:</span>
                      <span className="text-slate-700 font-bold">{editedDatos.Moneda_Origen || 'USD'}</span>
                    </div>
                  </div>

                  {/* Settlement Amounts Grid */}
                  <div className="space-y-2 py-1">
                    <div className="flex justify-between text-sm font-black text-slate-800">
                      <span>Importe Principal</span>
                      <span>USD {parseNum(editedDatos.Importe_Origen).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-400 font-semibold pl-2">
                      <span>Tipo de Cambio Aplicado:</span>
                      <span className="font-mono text-slate-600">${parseNum(editedDatos.Tipo_Cambio).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-slate-700 border-t pt-3 border-dashed border-slate-100">
                      <span>Equivalente en Pesos</span>
                      <span className="font-mono">ARS {parseNum(editedDatos.Importe_Pesos_ARS).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                  </div>

                  {/* Fees breakdown */}
                  <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-100 text-xs text-slate-500 font-semibold">
                    <div className="flex justify-between">
                      <span>Comisiones por Operación:</span>
                      <span className="font-mono text-slate-700">ARS {parseNum(editedDatos.Gastos_Comisiones).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>I.V.A. Comisión (21%):</span>
                      <span className="font-mono text-slate-700">ARS {parseNum(editedDatos.IVA).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Impuestos / Percepciones:</span>
                      <span className="font-mono text-slate-700">ARS {parseNum(editedDatos.Percepciones_Otros).toLocaleString('es-AR', { minimumFractionDigits: 2 }) || '0,00'}</span>
                    </div>
                  </div>

                  {/* Final net amount */}
                  <div className="border-t border-slate-100 pt-4 flex justify-between items-center text-sm font-black text-slate-800">
                    <span>Monto Total Debitado</span>
                    <span className="text-[#5f8d77] font-mono text-base">
                      ARS {(parseNum(editedDatos.Importe_Pesos_ARS) + parseNum(editedDatos.Gastos_Comisiones) + parseNum(editedDatos.IVA) + parseNum(editedDatos.Percepciones_Otros)).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>

                  {/* Ticket footer notice */}
                  <div className="text-[10px] text-slate-400 font-semibold text-center italic border-t pt-4 border-dashed border-slate-100 space-y-1">
                    <p>Documento generado digitalmente por Motor de OCR e Inteligencia Artificial.</p>
                    <p className="font-mono text-[9px]">ID: {result.documento_procesado}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

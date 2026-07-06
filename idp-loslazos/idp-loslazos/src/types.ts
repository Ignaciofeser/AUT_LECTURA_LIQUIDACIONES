export interface DatosSAP {
  N_documento: string;
  Sociedad: string;
  Ejercicio: string;
  Fecha_documento: string;
  Periodo: string;
  Referencia: string;
  Moneda_Origen: string;
  Importe_Origen: number | null;
  Importe_Pesos_ARS: number | null;
  Tipo_Cambio: number | null;
  Cuenta: string;
  Gastos_Comisiones: number | null;
  IVA: number | null;
  Percepciones_Otros: number | null;
  Texto: string;
  Asignacion: string;
  Contrato_Control: string;
  Operacion_Control: string;
}

export interface DatosExtraidos {
  _analisis_previo: string;
  datos: DatosSAP;
}

export interface DocumentoProcesado {
  documento_procesado: string;
  estado_final: 'aprobadas' | 'revision';
  motivo: string;
  datos_extraidos: DatosExtraidos;
}

/**
 * DTO Externo: Representa exactamente la estructura cruda entregada
 * por la API pública externa de Boostr (https://api.boostr.cl/holidays.json).
 */
export interface BoostrHolidayItemApiDto {
  /** Fecha del feriado en formato YYYY-MM-DD */
  date: string;
  /** Nombre oficial o motivo del feriado */
  title: string;
  /** Tipo de feriado (ej. "Civil", "Religioso") */
  type: string;
  /** Indica si es feriado irrenunciable según normativa vigente */
  inalienable: boolean;
  /** Clasificación adicional entregada por la API externa */
  extra?: string;
}

export interface BoostrHolidaysResponseApiDto {
  status: string;
  data: BoostrHolidayItemApiDto[];
}

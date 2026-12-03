/**
 * DTO Cliente / Frontend: Modelo limpio, enriquecido y tipado exclusivamente
 * con los atributos requeridos por la interfaz de usuario en React + Material UI.
 */
export type HolidayCategory = 'Civil' | 'Religioso' | 'Otro';

export interface HolidayClientDto {
  id: string;
  dateIso: string;
  formattedDate: string;
  shortDate: string;
  dayOfWeek: string;
  monthName: string;
  title: string;
  category: HolidayCategory;
  inalienable: boolean;
  statusLabel: string;
  extraClassification: string;
  daysRemaining: number;
  countdownLabel: string;
  isUpcoming: boolean;
  isLongWeekend: boolean;
  longWeekendNote: string;
  associatedLaw: string;
  impactRating: number;
}

export interface HolidaysSummaryClientDto {
  year: number;
  totalHolidays: number;
  upcomingCount: number;
  inalienableCount: number;
  longWeekendCount: number;
  nextHoliday: HolidayClientDto | null;
}

export interface HolidaysEnvelopeClientDto {
  source: 'boostr-api' | 'fallback-resilience';
  isFallback: boolean;
  message: string;
  fetchedAt: string;
  summary: HolidaysSummaryClientDto;
  upcomingHolidays: HolidayClientDto[];
  holidays: HolidayClientDto[];
}

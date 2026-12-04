import dayjs from 'dayjs';
import 'dayjs/locale/es';
import {
  BoostrHolidayItemApiDto,
  BoostrHolidaysResponseApiDto,
} from '../dto/holidays-api.dto';
import {
  HolidayCategory,
  HolidayClientDto,
  HolidaysEnvelopeClientDto,
} from '../dto/holidays-client.dto';

dayjs.locale('es');

interface MapOptions {
  isFallback: boolean;
  message: string;
  referenceDateIso?: string;
}

/**
 * Mapper puro encargado de sanitizar, enriquecer y transformar
 * los DTOs externos (Boostr API) al modelo requerido por el cliente Frontend.
 */
export class HolidaysMapper {
  private static capitalize(value: string): string {
    if (!value) return '';
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  private static sanitizeText(raw: string | undefined, fallback = ''): string {
    if (!raw || typeof raw !== 'string') return fallback;
    return raw.trim().replace(/\s+/g, ' ');
  }

  private static normalizeCategory(rawType: string | undefined): HolidayCategory {
    const normalized = (rawType ?? '').trim().toLowerCase();
    if (normalized.includes('civil')) return 'Civil';
    if (normalized.includes('relig')) return 'Religioso';
    return 'Otro';
  }

  private static buildCountdownLabel(daysRemaining: number): string {
    if (daysRemaining === 0) return '¡Es hoy!';
    if (daysRemaining === 1) return 'Falta 1 día';
    if (daysRemaining > 1) return `Faltan ${daysRemaining} días`;
    if (daysRemaining === -1) return 'Fue ayer';
    return `Hace ${Math.abs(daysRemaining)} días`;
  }

  private static resolveLongWeekendInfo(dayNumber: number): {
    isLongWeekend: boolean;
    longWeekendNote: string;
  } {
    // Dayjs: 0 = Domingo, 1 = Lunes, 2 = Martes, 3 = Miércoles, 4 = Jueves, 5 = Viernes, 6 = Sábado
    if (dayNumber === 1) {
      return {
        isLongWeekend: true,
        longWeekendNote: 'Fin de semana largo (Lunes)',
      };
    }
    if (dayNumber === 5) {
      return {
        isLongWeekend: true,
        longWeekendNote: 'Fin de semana largo (Viernes)',
      };
    }
    if (dayNumber === 2 || dayNumber === 4) {
      return {
        isLongWeekend: false,
        longWeekendNote:
          dayNumber === 2
            ? 'Martes (posible día sándwich lunes)'
            : 'Jueves (posible día sándwich viernes)',
      };
    }
    if (dayNumber === 0 || dayNumber === 6) {
      return {
        isLongWeekend: false,
        longWeekendNote: 'Coincide con fin de semana',
      };
    }
    return {
      isLongWeekend: false,
      longWeekendNote: 'Mitad de semana (Miércoles)',
    };
  }

  private static resolveAssociatedLaw(
    title: string,
    inalienable: boolean,
  ): string {
    const lower = title.toLowerCase();

    if (lower.includes('año nuevo')) {
      return 'Ley N° 2.977 y Ley N° 19.973 (Art. 2, Irrenunciable)';
    }
    if (lower.includes('viernes santo') || lower.includes('sábado santo')) {
      return 'Ley N° 2.977 (Festividades Religiosas Móviles)';
    }
    if (lower.includes('trabajo') || lower.includes('trabajador')) {
      return 'Código del Trabajo (Art. 35 bis) y Ley N° 19.973 (Irrenunciable)';
    }
    if (lower.includes('glorias navales')) {
      return 'Ley N° 2.977 (Conmemoración Histórica Civil)';
    }
    if (lower.includes('pueblos indígenas')) {
      return 'Ley N° 21.357 (Día Nacional de los Pueblos Indígenas)';
    }
    if (lower.includes('san pedro y san pablo')) {
      return 'Ley N° 2.977 y Ley N° 19.668 (Traslado a lunes)';
    }
    if (lower.includes('virgen del carmen')) {
      return 'Ley N° 20.148 (Reemplaza Corpus Christi)';
    }
    if (lower.includes('asunción')) {
      return 'Ley N° 2.977 (Festividad Religiosa Nacional)';
    }
    if (
      lower.includes('independencia') ||
      lower.includes('glorias del ejército') ||
      lower.includes('fiestas patrias')
    ) {
      return inalienable
        ? 'Ley N° 2.977 y Ley N° 19.973 (Feriado Irrenunciable)'
        : 'Ley N° 20.215 / Ley N° 20.983 (Feriado Adicional Fiestas Patrias)';
    }
    if (lower.includes('encuentro de dos mundos')) {
      return 'Ley N° 3.810 y Ley N° 19.668 (Traslado a lunes)';
    }
    if (lower.includes('iglesias evangélicas') || lower.includes('protestantes')) {
      return 'Ley N° 20.299 (Día Nacional Iglesias Evangélicas y Protestantes)';
    }
    if (lower.includes('todos los santos')) {
      return 'Ley N° 2.977 (Festividad Religiosa)';
    }
    if (lower.includes('inmaculada concepción')) {
      return 'Ley N° 2.977 (Festividad Religiosa)';
    }
    if (lower.includes('navidad')) {
      return 'Ley N° 2.977 y Ley N° 19.973 (Art. 2, Irrenunciable)';
    }
    if (lower.includes('eleccion') || lower.includes('plebiscito')) {
      return 'Ley N° 18.700 (Orgánica Constitucional sobre Votaciones Populares)';
    }

    return inalienable
      ? 'Ley N° 19.973 y Código del Trabajo (Art. 35)'
      : 'Ley N° 2.977 y Código del Trabajo (Art. 35)';
  }

  private static computeImpactRating(
    inalienable: boolean,
    isLongWeekend: boolean,
    dayNumber: number,
  ): number {
    const isWeekend = dayNumber === 0 || dayNumber === 6;
    if (inalienable && isLongWeekend) return 5;
    if (inalienable && !isWeekend) return 5;
    if (isLongWeekend) return 4;
    if (inalienable && isWeekend) return 4;
    if (!isWeekend) return 3;
    return 2;
  }

  static toClientItem(
    rawItem: BoostrHolidayItemApiDto,
    referenceDay: dayjs.Dayjs,
    index: number,
  ): HolidayClientDto {
    const cleanTitle = this.sanitizeText(rawItem.title, 'Feriado Oficial');
    const parsedDate = dayjs(rawItem.date);
    const validDate = parsedDate.isValid() ? parsedDate : referenceDay;

    const targetStart = validDate.startOf('day');
    const refStart = referenceDay.startOf('day');
    const daysRemaining = targetStart.diff(refStart, 'day');
    const dayNumber = validDate.day();

    const dayOfWeek = this.capitalize(validDate.format('dddd'));
    const monthName = this.capitalize(validDate.format('MMMM'));
    const formattedDate = `${dayOfWeek} ${validDate.format('DD')} de ${validDate.format('MMMM')} de ${validDate.format('YYYY')}`;
    const shortDate = `${validDate.format('DD')} ${this.capitalize(validDate.format('MMM')).replace('.', '')} ${validDate.format('YYYY')}`;

    const category = this.normalizeCategory(rawItem.type);
    const inalienable = Boolean(rawItem.inalienable);
    const { isLongWeekend, longWeekendNote } =
      this.resolveLongWeekendInfo(dayNumber);

    const slug = cleanTitle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    return {
      id: `${validDate.format('YYYY-MM-DD')}-${slug || index}`,
      dateIso: validDate.format('YYYY-MM-DD'),
      formattedDate,
      shortDate,
      dayOfWeek,
      monthName,
      title: cleanTitle,
      category,
      inalienable,
      statusLabel: inalienable ? 'Irrenunciable' : 'Renunciable',
      extraClassification: this.sanitizeText(
        rawItem.extra,
        inalienable ? `${category} e Irrenunciable` : category,
      ),
      daysRemaining,
      countdownLabel: this.buildCountdownLabel(daysRemaining),
      isUpcoming: daysRemaining >= 0,
      isLongWeekend,
      longWeekendNote,
      associatedLaw: this.resolveAssociatedLaw(cleanTitle, inalienable),
      impactRating: this.computeImpactRating(
        inalienable,
        isLongWeekend,
        dayNumber,
      ),
    };
  }

  static toClientEnvelope(
    payload: BoostrHolidaysResponseApiDto | BoostrHolidayItemApiDto[],
    options: MapOptions,
  ): HolidaysEnvelopeClientDto {
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

    const referenceDay = options.referenceDateIso
      ? dayjs(options.referenceDateIso)
      : dayjs();

    const holidays = rawList
      .filter((item) => Boolean(item && item.date && item.title))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((item, idx) => this.toClientItem(item, referenceDay, idx));

    const upcomingHolidays = holidays.filter((h) => h.isUpcoming);
    const inalienableCount = holidays.filter((h) => h.inalienable).length;
    const longWeekendCount = holidays.filter((h) => h.isLongWeekend).length;
    const inferredYear =
      holidays.length > 0
        ? dayjs(holidays[0].dateIso).year()
        : referenceDay.year();

    return {
      source: options.isFallback ? 'fallback-resilience' : 'boostr-api',
      isFallback: options.isFallback,
      message: options.message,
      fetchedAt: dayjs().toISOString(),
      summary: {
        year: inferredYear,
        totalHolidays: holidays.length,
        upcomingCount: upcomingHolidays.length,
        inalienableCount,
        longWeekendCount,
        nextHoliday: upcomingHolidays.length > 0 ? upcomingHolidays[0] : null,
      },
      upcomingHolidays,
      holidays,
    };
  }
}

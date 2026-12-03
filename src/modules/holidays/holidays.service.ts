import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import dayjs from 'dayjs';
import {
  BoostrHolidayItemApiDto,
  BoostrHolidaysResponseApiDto,
} from './dto/holidays-api.dto';
import { HolidaysEnvelopeClientDto } from './dto/holidays-client.dto';
import { HolidaysMapper } from './mapper/holidays.mapper';

@Injectable()
export class HolidaysService {
  private readonly logger = new Logger(HolidaysService.name);
  private readonly externalUrl =
    process.env.BOOSTR_HOLIDAYS_URL ?? 'https://api.boostr.cl/holidays.json';

  constructor(private readonly httpService: HttpService) {}

  async getHolidays(simulateFallback = false): Promise<HolidaysEnvelopeClientDto> {
    if (simulateFallback) {
      this.logger.warn(
        'Modo de simulación de fallback activado explícitamente por parámetro.',
      );
      return HolidaysMapper.toClientEnvelope(this.buildFallbackRawData(), {
        isFallback: true,
        message:
          'Modo resiliencia activo (simulación): mostrando catálogo local de respaldo estructurado.',
      });
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<
          BoostrHolidaysResponseApiDto | BoostrHolidayItemApiDto[]
        >(this.externalUrl, {
          headers: {
            Accept: 'application/json',
            'User-Agent': 'TallerFrontend-BFF-NestJS/1.0',
          },
        }),
      );

      const payload = response.data;
      const hasValidItems =
        Array.isArray(payload) ||
        (payload && typeof payload === 'object' && Array.isArray(payload.data));

      if (!hasValidItems) {
        throw new Error(
          'La estructura recibida desde Boostr API no contiene un listado válido.',
        );
      }

      return HolidaysMapper.toClientEnvelope(payload, {
        isFallback: false,
        message: 'Feriados nacionales obtenidos y procesados desde Boostr API.',
      });
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : 'Error desconocido de red';
      this.logger.error(
        `Fallo al consultar API externa (${this.externalUrl}): ${reason}. Entregando respuesta degradada (fallback).`,
      );

      return HolidaysMapper.toClientEnvelope(this.buildFallbackRawData(), {
        isFallback: false,
        message:
          'La API externa no respondió a tiempo o presentó un error. Se muestran datos locales de respaldo (Fallback BFF).',
      });
    }
  }

  /**
   * Catálogo predeterminado estructurado para garantizar continuidad operativa
   * ante caídas, errores 5xx o timeouts del proveedor externo.
   */
  private buildFallbackRawData(): BoostrHolidaysResponseApiDto {
    const year = dayjs().year();
    return {
      status: 'fallback',
      data: [
        {
          date: `${year}-01-01`,
          title: 'Año Nuevo',
          type: 'Civil',
          inalienable: true,
          extra: 'Civil e Irrenunciable',
        },
        {
          date: `${year}-04-03`,
          title: 'Viernes Santo',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-04-04`,
          title: 'Sábado Santo',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-05-01`,
          title: 'Día Nacional del Trabajo',
          type: 'Civil',
          inalienable: true,
          extra: 'Civil e Irrenunciable',
        },
        {
          date: `${year}-05-21`,
          title: 'Día de las Glorias Navales',
          type: 'Civil',
          inalienable: false,
          extra: 'Civil',
        },
        {
          date: `${year}-06-21`,
          title: 'Día Nacional de los Pueblos Indígenas',
          type: 'Civil',
          inalienable: false,
          extra: 'Civil',
        },
        {
          date: `${year}-06-29`,
          title: 'San Pedro y San Pablo',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-07-16`,
          title: 'Día de la Virgen del Carmen',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-08-15`,
          title: 'Asunción de la Virgen',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-09-18`,
          title: 'Independencia Nacional',
          type: 'Civil',
          inalienable: true,
          extra: 'Civil e Irrenunciable',
        },
        {
          date: `${year}-09-19`,
          title: 'Día de las Glorias del Ejército',
          type: 'Civil',
          inalienable: true,
          extra: 'Civil e Irrenunciable',
        },
        {
          date: `${year}-10-12`,
          title: 'Encuentro de Dos Mundos',
          type: 'Civil',
          inalienable: false,
          extra: 'Civil',
        },
        {
          date: `${year}-10-31`,
          title: 'Día de las Iglesias Evangélicas y Protestantes',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-11-01`,
          title: 'Día de Todos los Santos',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-12-08`,
          title: 'Inmaculada Concepción',
          type: 'Religioso',
          inalienable: false,
          extra: 'Religioso',
        },
        {
          date: `${year}-12-25`,
          title: 'Navidad',
          type: 'Religioso',
          inalienable: true,
          extra: 'Religioso e Irrenunciable',
        },
      ],
    };
  }
}

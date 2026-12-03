import { Controller, Get, Query } from '@nestjs/common';
import { HolidaysService } from './holidays.service';
import { HolidaysEnvelopeClientDto } from './dto/holidays-client.dto';

@Controller('holidays')
export class HolidaysController {
  constructor(private readonly holidaysService: HolidaysService) {}

  @Get()
  async findAll(
    @Query('fallback') fallbackQuery?: string,
  ): Promise<HolidaysEnvelopeClientDto> {
    const simulateFallback =
      fallbackQuery === 'true' || fallbackQuery === '1';
    return this.holidaysService.getHolidays(simulateFallback);
  }
}

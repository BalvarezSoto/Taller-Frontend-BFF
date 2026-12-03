import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { HolidaysController } from './holidays.controller';
import { HolidaysService } from './holidays.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: Number(process.env.HTTP_TIMEOUT_MS ?? 6000),
      maxRedirects: 3,
    }),
  ],
  controllers: [HolidaysController],
  providers: [HolidaysService],
})
export class HolidaysModule {}

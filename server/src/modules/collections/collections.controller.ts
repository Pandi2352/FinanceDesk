import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { CollectionsService } from './collections.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('collections')
@UseGuards(JwtAuthGuard)
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Get('today')
  getToday(@Query('date') date?: string) {
    return this.collectionsService.getToday(date);
  }

  @Get('summary')
  getSummary(@Query('date') date?: string) {
    return this.collectionsService.getSummary(date);
  }
}

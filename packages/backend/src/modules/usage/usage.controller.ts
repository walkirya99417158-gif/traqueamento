import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard';
import { AdminGuard } from '../../common/guards/admin.guard';
import { UsageService } from './usage.service';

/** Aba "Uso e Limites": consumo da instalacao inteira, por isso so admin. */
@Controller('usage')
@UseGuards(AuthGuard, AdminGuard)
export class UsageController {
  constructor(private readonly usage: UsageService) {}

  @Get()
  getUsage() {
    return this.usage.getUsage();
  }
}

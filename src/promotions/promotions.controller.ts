import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PromotionsService } from './promotions.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionDto } from './dto/update-promotion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('promotions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) { }

  @Post()
  @Roles('admin', 'doctor')
  create(@Body() createPromotionDto: CreatePromotionDto) {
    return this.promotionsService.create(createPromotionDto);
  }

  @Get()
  @Roles('admin', 'doctor', 'recepcionista')
  findAll() {
    return this.promotionsService.findAll();
  }

  @Get('active')
  @Roles('admin', 'doctor', 'recepcionista')
  findActive() {
    return this.promotionsService.findActive();
  }

  @Get(':id')
  @Roles('admin', 'doctor', 'recepcionista')
  findOne(@Param('id') id: string) {
    return this.promotionsService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'doctor')
  update(@Param('id') id: string, @Body() updatePromotionDto: UpdatePromotionDto) {
    return this.promotionsService.update(id, updatePromotionDto);
  }

  @Delete(':id')
  @Roles('admin', 'doctor')
  remove(@Param('id') id: string) {
    return this.promotionsService.remove(id);
  }

  @Post(':id/calculate')
  @Roles('admin', 'doctor', 'recepcionista')
  calculateDiscount(
    @Param('id') promotionId: string,
    @Body() body: { orderAmount: number },
  ) {
    return this.promotionsService.calculateDiscount(promotionId, body.orderAmount);
  }
}

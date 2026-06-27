import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrderStatus } from './entities/order.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) { }

  @Post()
  @Roles('admin', 'recepcionista', 'doctor')
  create(
    @Body() createOrderDto: CreateOrderDto,
    @Request() req: { user: { id: string } },
  ) {
    return this.ordersService.create(createOrderDto, req.user.id);
  }

  @Get()
  @Roles('admin', 'recepcionista', 'doctor')
  findAll(@Query('search') search?: string) {
    return this.ordersService.findAll(search);
  }

  @Get('stats')
  @Roles('admin', 'recepcionista', 'doctor')
  getDashboardStats() {
    return this.ordersService.getDashboardStats();
  }

  @Get('status/:status')
  @Roles('admin', 'recepcionista', 'doctor')
  findByStatus(@Param('status') status: OrderStatus) {
    return this.ordersService.findByStatus(status);
  }

  @Get('patient/:patientId')
  @Roles('admin', 'recepcionista', 'doctor')
  findByPatient(@Param('patientId') patientId: string) {
    return this.ordersService.findByPatient(patientId);
  }

  @Get(':id')
  @Roles('admin', 'recepcionista', 'doctor')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'recepcionista', 'doctor')
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }
}

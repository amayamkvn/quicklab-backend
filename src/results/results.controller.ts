import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ResultsService } from './results.service';
import { CreateResultDto } from './dto/create-result.dto';
import { UpdateResultDto } from './dto/update-result.dto';
import { ResultStatus } from './entities/result.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('results')
@ApiBearerAuth()
@Controller('results')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ResultsController {
  constructor(private readonly resultsService: ResultsService) { }

  @Post()
  @Roles('admin', 'doctor')
  create(@Body() createResultDto: CreateResultDto) {
    return this.resultsService.create(createResultDto);
  }

  @Get()
  @Roles('admin', 'doctor')
  findAll() {
    return this.resultsService.findAll();
  }

  @Get('status/:status')
  @Roles('admin', 'doctor')
  findByStatus(@Param('status') status: ResultStatus) {
    return this.resultsService.findByStatus(status);
  }

  @Get('patient/:patientId')
  @Roles('admin', 'doctor', 'recepcionista')
  findByPatient(@Param('patientId') patientId: string) {
    return this.resultsService.findByPatient(patientId);
  }

  @Get('order/:orderId')
  @Roles('admin', 'doctor', 'recepcionista')
  findByOrder(@Param('orderId') orderId: string) {
    return this.resultsService.findByOrder(orderId);
  }

  @Get(':id')
  @Roles('admin', 'doctor', 'recepcionista')
  findOne(@Param('id') id: string) {
    return this.resultsService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'doctor')
  update(
    @Param('id') id: string,
    @Body() updateResultDto: UpdateResultDto,
    @Request() req: { user: { id: string } },
  ) {
    return this.resultsService.update(id, updateResultDto, req.user.id);
  }

  @Patch(':id/deliver')
  @Roles('admin', 'doctor', 'recepcionista')
  markAsDelivered(@Param('id') id: string) {
    return this.resultsService.markAsDelivered(id);
  }

  @Delete(':id')
  @Roles('admin', 'doctor')
  remove(@Param('id') id: string) {
    return this.resultsService.remove(id);
  }
}

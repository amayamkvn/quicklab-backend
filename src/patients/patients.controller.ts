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
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { MailService } from '../mail/mail.service';

@ApiTags('patients')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
    private readonly mailService: MailService,
  ) { }

  @Post()
  @Roles('admin', 'recepcionista', 'doctor')
  create(@Body() createPatientDto: CreatePatientDto) {
    return this.patientsService.create(createPatientDto);
  }

  @Get()
  @Roles('admin', 'recepcionista', 'doctor')
  findAll() {
    return this.patientsService.findAll();
  }

  @Get('search')
  @Roles('admin', 'recepcionista', 'doctor')
  search(@Query('q') query: string) {
    return this.patientsService.searchPatients(query);
  }

  @Get(':id')
  @Roles('admin', 'recepcionista', 'doctor')
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Get(':id/records')
  @Roles('admin', 'recepcionista', 'doctor')
  getPatientRecord(@Param('id') id: string) {
    return this.patientsService.getPatientRecord(id);
  }

  @Get('document/:documentNumber')
  @Roles('admin', 'recepcionista', 'doctor')
  findByDocument(@Param('documentNumber') documentNumber: string) {
    return this.patientsService.findByDocument(documentNumber);
  }

  @Post(':patientId/orders/:orderId/send-results')
  @Roles('admin', 'doctor')
  async sendResultsByEmail(
    @Param('patientId') patientId: string,
    @Param('orderId') orderId: string,
    @Body() body: {
      patientName: string;
      patientEmail: string;
      orderNumber: string;
      orderDate: string;
      results: { examName: string; value: string; unit: string; reference: string; observations?: string }[];
    },
  ) {
    if (!body.patientEmail) {
      return { success: false, message: 'El paciente no tiene correo electrónico registrado.' };
    }

    const result = await this.mailService.sendResultsEmail({
      to: body.patientEmail,
      patientName: body.patientName,
      orderNumber: body.orderNumber,
      orderDate: body.orderDate,
      results: body.results,
    });

    return {
      success: result.success,
      message: result.success
        ? `Resultados enviados exitosamente a ${body.patientEmail}`
        : `Error al enviar: ${result.error}`,
    };
  }

  @Patch(':id')
  @Roles('admin', 'recepcionista', 'doctor')
  update(@Param('id') id: string, @Body() updatePatientDto: UpdatePatientDto) {
    return this.patientsService.update(id, updatePatientDto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.patientsService.remove(id);
  }
}

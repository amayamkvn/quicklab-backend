import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;
  private readonly emailUser: string;

  constructor(private configService: ConfigService) {
    this.emailUser = this.configService.get<string>('EMAIL_USER') || '';
    
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: this.emailUser,
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
    });
  }

  async sendResultsEmail(params: {
    to: string;
    patientName: string;
    orderNumber: string;
    orderDate: string;
    results: { examName: string; value: string; unit: string; reference: string; observations?: string }[];
  }): Promise<{ success: boolean; error?: string }> {
    const { to, patientName, orderNumber, orderDate, results } = params;

    const resultRowsHtml = results.map(r => `
      <tr>
        <td style="padding:12px 16px; border-bottom:1px solid #e8eff3; font-size:14px; color:#2a3439; font-weight:500;">
          ${r.examName}
        </td>
        <td style="padding:12px 16px; border-bottom:1px solid #e8eff3; font-size:15px; font-weight:700; color:#316190; text-align:center;">
          ${r.value || '—'}
        </td>
        <td style="padding:12px 16px; border-bottom:1px solid #e8eff3; font-size:13px; color:#566166; text-align:center;">
          ${r.unit || '—'}
        </td>
        <td style="padding:12px 16px; border-bottom:1px solid #e8eff3; font-size:13px; color:#566166;">
          ${r.reference || '—'}
        </td>
        ${r.observations ? `<td style="padding:12px 16px; border-bottom:1px solid #e8eff3; font-size:12px; color:#78350f; font-style:italic;">${r.observations}</td>` : `<td style="padding:12px 16px; border-bottom:1px solid #e8eff3; color:#a9b4b9; font-size:12px;">—</td>`}
      </tr>
    `).join('');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Resultados de Exámenes - ${orderNumber}</title>
</head>
<body style="margin:0;padding:0;background:#f0f4f7;font-family:'Inter',Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(42,52,57,0.08);">

          <!-- Accent band -->
          <tr>
            <td style="height:6px;background:linear-gradient(to right,#316190,#235583);"></td>
          </tr>

          <!-- Header -->
          <tr>
            <td style="padding:32px 40px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#566166;margin-bottom:4px;">Laboratorio Clínico</div>
                    <div style="font-size:20px;font-weight:800;color:#316190;">Martínez Ruiz</div>
                  </td>
                  <td align="right" style="font-size:12px;color:#566166;line-height:1.7;">
                    <div>El Paraíso, El Paraíso, Honduras</div>
                    <div>Tel: 9992-9992</div>
                    <div>RTN: 07061999130660</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Title -->
          <tr>
            <td style="padding:0 40px 24px;">
              <div style="font-size:24px;font-weight:800;color:#2a3439;text-transform:uppercase;letter-spacing:-0.02em;border-bottom:1px solid #e8eff3;padding-bottom:16px;">
                Reporte de Resultados
              </div>
            </td>
          </tr>

          <!-- Patient & order info -->
          <tr>
            <td style="padding:0 40px 24px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="gap:16px;">
                <tr>
                  <td width="48%" style="background:#f0f4f7;border-radius:12px;padding:20px;vertical-align:top;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#566166;margin-bottom:12px;">Paciente</div>
                    <div style="font-size:16px;font-weight:800;color:#2a3439;">${patientName}</div>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="background:#f0f4f7;border-radius:12px;padding:20px;vertical-align:top;">
                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#566166;margin-bottom:12px;">Orden</div>
                    <div style="font-size:16px;font-weight:800;color:#316190;">#${orderNumber}</div>
                    <div style="font-size:13px;color:#566166;margin-top:4px;">${orderDate}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Results table -->
          <tr>
            <td style="padding:0 40px 32px;">
              <div style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:#316190;margin-bottom:12px;">Resultados de Exámenes</div>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-radius:10px;overflow:hidden;border:1px solid #e8eff3;">
                <thead>
                  <tr style="background:#f8f9fa;">
                    <th style="padding:10px 16px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#566166;text-align:left;">Examen</th>
                    <th style="padding:10px 16px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#566166;text-align:center;">Resultado</th>
                    <th style="padding:10px 16px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#566166;text-align:center;">Unidad</th>
                    <th style="padding:10px 16px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#566166;">Referencia</th>
                    <th style="padding:10px 16px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#566166;">Observaciones</th>
                  </tr>
                </thead>
                <tbody>
                  ${resultRowsHtml}
                </tbody>
              </table>
            </td>
          </tr>

          <!-- Disclaimer -->
          <tr>
            <td style="padding:0 40px 32px;">
              <div style="background:#fffbeb;border-left:3px solid #f59e0b;border-radius:0 8px 8px 0;padding:14px 18px;">
                <div style="font-size:12px;color:#78350f;line-height:1.7;">
                  <strong>Aviso de Confidencialidad:</strong> Este documento y la información que contiene son estrictamente confidenciales y están dirigidos únicamente al paciente y su médico tratante. La interpretación de estos resultados debe ser realizada por un profesional médico calificado.
                </div>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 40px;background:#f8f9fa;border-top:1px solid #e8eff3;">
              <div style="font-size:11px;color:#a9b4b9;text-align:center;">
                © ${new Date().getFullYear()} Laboratorio Clínico Martínez Ruiz · El Paraíso, Honduras
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    try {
      if (!this.emailUser) {
        return { success: false, error: 'Credenciales de correo no configuradas en el servidor.' };
      }

      await this.transporter.sendMail({
        from: `"Laboratorio Clínico Martínez Ruiz" <${this.emailUser}>`,
        to: to,
        subject: `Resultados de Exámenes - Orden #${orderNumber}`,
        html: html,
      });

      return { success: true };
    } catch (err: any) {
      console.error('Error enviando correo:', err);
      return { success: false, error: err.message || 'Error desconocido al enviar correo' };
    }
  }
}

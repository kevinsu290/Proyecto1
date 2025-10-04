import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import Handlebars from 'handlebars';

export async function generarPdfSolicitud(datos, nombreArchivo) {
const plantilla = `
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 12px; color: #222; line-height: 1.5; }
    h1,h2,h3 { margin: 0 0 10px; color: #003366; }
    .header { text-align: center; border-bottom: 2px solid #003366; padding-bottom: 10px; margin-bottom: 20px; }
    .header img { height: 60px; margin-bottom: 8px; }
    .section { margin-bottom: 20px; }
    .section-title { background: #f0f0f0; padding: 6px 10px; font-weight: bold; border-left: 4px solid #003366; margin-bottom: 10px; }
    .box { border: 1px solid #ccc; border-radius: 6px; padding: 12px; margin-bottom: 12px; }
    .row { display: flex; gap: 16px; }
    .col { flex: 1; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #ddd; padding: 6px; font-size: 11px; text-align: left; }
    th { background: #f9f9f9; }
    .muted { color: #666; }
    footer { position: fixed; bottom: 10px; left: 0; right: 0; text-align: center; font-size: 10px; color: #777; }
  </style>
</head>
<body>
  <div class="header">
    <img src="https://www.inmovaluar.com/wp-content/uploads/2022/08/Inmovaluar-Logo.png"/>
    <h2>Dirección General de Catastro y Avalúo de Bienes Inmuebles</h2>
    <h3>Solicitud</h3>
  </div>

  <div class="section">
    <div class="section-title">Datos del Abogado</div>
    <div class="box">
      <strong>{{abogado.nombre}}</strong><br/>
      DPI: {{abogado.dpi}} | Colegiado: {{abogado.colegiado}} | NIT: {{abogado.nit}}<br/>
      Correo: {{abogado.correo}} | Tel: {{abogado.telefono}}<br/>
      Dirección de notificaciones: {{abogado.direccion_notificaciones}}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Datos del Valuador</div>
    <div class="box">
      <strong>{{valuador.nombre}}</strong><br/>
      Registro: {{valuador.registro}} | DPI: {{valuador.dpi}}<br/>
      Dirección de notificaciones: {{valuador.direccion_notificaciones}}
    </div>
  </div>

  <div class="section">
    <div class="section-title">Datos de la Propiedad</div>
    <div class="box">
      Propietario: <strong>{{propiedad.propietario}}</strong><br/>
      Finca: {{propiedad.finca}}<br/>
      Dirección: {{propiedad.direccion}}<br/>
      Área: {{propiedad.area_m2}} m²
    </div>
  </div>

  <div class="section">
    <div class="section-title">Colindancias</div>
    <table>
      <thead>
        <tr>
          <th>Orientación</th>
          <th>Medida (m)</th>
          <th>Colindante</th>
        </tr>
      </thead>
      <tbody>
        {{#each colindancias}}
        <tr>
          <td>{{orientacion}}</td>
          <td>{{medida_m}}</td>
          <td>{{colindante}}</td>
        </tr>
        {{/each}}
      </tbody>
    </table>
  </div>

  <div class="section">
    <div class="section-title">Módulo Legal</div>
    <div class="box">
      Tipo de respaldo: {{modulo_legal.tipo_respaldo}}<br/>
      {{#if modulo_legal.fecha_certificacion}}
      Fecha certificación: {{modulo_legal.fecha_certificacion}}<br/>
      {{/if}}
      {{#if modulo_legal.no_escritura}}
      No. de escritura: {{modulo_legal.no_escritura}}<br/>
      {{/if}}
      {{#if modulo_legal.abogado_que_fracciona}}
      Abogado que fracciona: {{modulo_legal.abogado_que_fracciona}}<br/>
      {{/if}}
      {{#if modulo_legal.observaciones}}
      Observaciones: {{modulo_legal.observaciones}}
      {{/if}}
    </div>
  </div>
</body>
</html>
`;

  const template = Handlebars.compile(plantilla);
  const html = template(datos);

  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  const dir = process.env.PDF_DIR || './pdfs';
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const ruta = path.join(dir, nombreArchivo);

  await page.pdf({ path: ruta, format: 'A4', printBackground: true });
  await browser.close();

  return ruta;
}

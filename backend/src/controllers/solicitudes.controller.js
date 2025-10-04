import { pool } from '../db.js';
import { areaDesdeColindancias } from '../services/area.service.js';
import { generarPdfSolicitud } from '../services/pdf.service.js';
import path from 'path';

export async function crearSolicitud(req, res) {
  try {
    // Validaciones iniciales
    if (!req.file) {
      return res.status(400).json({ error: 'Debe adjuntar el documento de respaldo en el campo "respaldo".' });
    }
    if (!req.body?.payload) {
      return res.status(400).json({ error: 'Debe enviar "payload" con los datos en JSON.' });
    }

    // Parsear payload (si viene como string)
    const datos = typeof req.body.payload === 'string'
      ? JSON.parse(req.body.payload)
      : req.body.payload;

    const archivo = req.file;

    // Validar que abogado tenga datos
    if (!datos.abogado || Object.keys(datos.abogado).length === 0) {
      return res.status(400).json({ error: 'Los datos del abogado están vacíos o incompletos.' });
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      console.log('Payload recibido:', datos);
      console.log('Objeto abogado:', datos.abogado);

      // Insertar abogado y valuador
      const [abRes] = await conn.query('INSERT INTO abogados SET ?', datos.abogado);
      const [vaRes] = await conn.query('INSERT INTO valuadores SET ?', datos.valuador);

      // Calcular área si no viene en payload
      let area_m2 = datos?.propiedad?.area_m2 ?? null;
      if (area_m2 == null) {
        const area = areaDesdeColindancias(datos.colindancias || []);
        if (area != null) area_m2 = area;
      }

      // Insertar propiedad
      const [prRes] = await conn.query('INSERT INTO propiedades SET ?', {
        ...datos.propiedad,
        area_m2
      });

      // Insertar solicitud
      const [soRes] = await conn.query('INSERT INTO solicitudes SET ?', {
        abogado_id: abRes.insertId,
        valuador_id: vaRes.insertId,
        propiedad_id: prRes.insertId,
        tipo_respaldo: datos.modulo_legal.tipo_respaldo,
        respaldo_filename: archivo.filename,
        respaldo_mimetype: archivo.mimetype,
        respaldo_size: archivo.size,
        fecha_certificacion: datos.modulo_legal.fecha_certificacion || null,
        no_escritura: datos.modulo_legal.no_escritura || null,
        abogado_que_fracciona: datos.modulo_legal.abogado_que_fracciona || null,
        observaciones: datos.modulo_legal.observaciones || null
      });

      // Insertar colindancias si existen
      if (Array.isArray(datos.colindancias) && datos.colindancias.length > 0) {
        const valores = datos.colindancias.map(c => [
          soRes.insertId,
          c.orientacion,
          c.medida_m,
          c.colindante
        ]);
        await conn.query(
          'INSERT INTO colindancias (solicitud_id, orientacion, medida_m, colindante) VALUES ?',
          [valores]
        );
      }

      await conn.commit();

      // Generar PDF
      const rutaPdf = await generarPdfSolicitud(
        {
          abogado: datos.abogado,
          valuador: datos.valuador,
          propiedad: { ...datos.propiedad, area_m2 },
          colindancias: datos.colindancias || [],
          modulo_legal: datos.modulo_legal
        },
        `solicitud_${soRes.insertId}.pdf`
      );

      // Guardar PDF en BD
      await pool.query('INSERT INTO pdfs SET ?', {
        solicitud_id: soRes.insertId,
        filename: path.basename(rutaPdf)
      });

      return res.status(201).json({
        solicitud_id: soRes.insertId,
        pdf: path.basename(rutaPdf),
        message: 'Solicitud creada correctamente'
      });
    } catch (e) {
      await conn.rollback();
      console.error(e);
      return res.status(500).json({ error: 'No se pudo crear la solicitud' });
    } finally {
      conn.release();
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}

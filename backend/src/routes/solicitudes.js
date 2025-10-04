import { Router } from 'express';
import { crearSolicitud } from '../controllers/solicitudes.controller.js';
import { subirRespaldo } from '../middlewares/subida.middleware.js';

const router = Router();

router.post('/', subirRespaldo.single('respaldo'), crearSolicitud);

export default router;

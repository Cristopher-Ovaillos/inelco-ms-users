import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { estadosEmpleo } from './catalogo.controller.ts';
import { autenticado } from '../../core/middlewares/identidad.ts';

const router = Router();

// catalogo: para leerlo alcanza con la sesion
router.get('/', autenticado, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Lista los estados de empleo posibles de un empleado'
    // #swagger.responses[200] = { description: 'Lista de estados de empleo' }
    return estadosEmpleo(req, res);
}));

export default router;

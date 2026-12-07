import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { estadosEmpleo } from './catalogo.controller.ts';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Lista los estados de empleo posibles de un empleado'
    // #swagger.responses[200] = { description: 'Lista de estados de empleo' }
    return estadosEmpleo(req, res);
}));

export default router;

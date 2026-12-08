import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { permisos } from './catalogo.controller.ts';
import { requierePermiso } from '../../core/middlewares/identidad.ts';

const router = Router();

// los permisos solo le sirven a quien los asigna al equipo
router.get('/', requierePermiso('GESTIONAR_EQUIPO'), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Lista los permisos que se pueden asignar a un empleado'
    // #swagger.responses[200] = { description: 'Lista de permisos' }
    return permisos(req, res);
}));

export default router;

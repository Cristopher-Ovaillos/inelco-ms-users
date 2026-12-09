import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { validateRequest } from '../../core/middlewares/validateRequest.ts';
import { obtenerIdentidadSchema, unirIdentidadSchema } from './identidad.schema.ts';
import { obtenerPorSub, unir } from './identidad.controller.ts';

const router = Router();

// ruta interna: la consulta el gateway, no el portal. el gateway no tiene /internal en su
// lista de rutas, asi que desde afuera nunca llega hasta aca
router.get('/:sub', validateRequest(obtenerIdentidadSchema), asyncHandler(async (req, res) => {
    // #swagger.ignore = true
    return obtenerPorSub(req, res);
}));

// tambien interna: el gateway la usa la primera vez que alguien entra, con el correo que le dio Auth0
router.put('/:sub', validateRequest(unirIdentidadSchema), asyncHandler(async (req, res) => {
    // #swagger.ignore = true
    return unir(req, res);
}));

export default router;

import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { validateRequest } from '../../core/middlewares/validateRequest.ts';
import {
    listarUsuariosSchema,
    obtenerUsuarioSchema,
    editarUsuarioSchema,
    cambiarActivoSchema,
} from './usuario.schema.ts';
import { listar, obtener, editar, cambiarActivo } from './usuario.controller.ts';
import { requierePermiso, autenticado } from '../../core/middlewares/identidad.ts';

const router = Router();

// las rutas fijas (por ejemplo /resumen) tienen que ir antes de /:usuario_id: si no,
// express leeria "resumen" como si fuera un id

// alcanza con uno de los dos permisos. que tipo de usuario ve cada uno se filtra en el controller
router.get('/', requierePermiso('GESTIONAR_CLIENTES', 'GESTIONAR_EQUIPO'), validateRequest(listarUsuariosSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Usuarios']
    // #swagger.summary = 'Lista los usuarios con paginación y filtros. Cada permiso muestra solo los de su tipo'
    // #swagger.parameters['page'] = { in: 'query', type: 'integer', description: 'Página, empieza en 0' }
    // #swagger.parameters['limit'] = { in: 'query', type: 'integer', description: 'Cantidad por página, máximo 100' }
    // #swagger.parameters['activo'] = { in: 'query', type: 'string', enum: ['true', 'false'] }
    // #swagger.parameters['tipo'] = { in: 'query', type: 'string', enum: ['cliente', 'empleado'] }
    // #swagger.parameters['search'] = { in: 'query', type: 'string', description: 'Nombre o email' }
    // #swagger.responses[200] = { description: 'Lista paginada de usuarios' }
    return listar(req, res);
}));

// aca solo se pide sesion: a quien se puede ver lo decide comprobarAcceso en el service
router.get('/:usuario_id', autenticado, validateRequest(obtenerUsuarioSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Usuarios']
    // #swagger.summary = 'Devuelve un usuario. Cada uno ve el suyo; GESTIONAR_CLIENTES o GESTIONAR_EQUIPO ven los de su tipo'
    // #swagger.parameters['usuario_id'] = { description: 'UUID del usuario' }
    // #swagger.responses[200] = { description: 'Usuario' }
    // #swagger.responses[404] = { description: 'No existe o quien pide no puede verlo' }
    return obtener(req, res);
}));

router.put('/:usuario_id', autenticado, validateRequest(editarUsuarioSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Usuarios']
    // #swagger.summary = 'Edita el nombre y el teléfono de un usuario. Cada uno edita el suyo; GESTIONAR_CLIENTES o GESTIONAR_EQUIPO los de su tipo'
    // #swagger.parameters['usuario_id'] = { description: 'UUID del usuario' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                nombre_completo: { type: 'string', example: 'Laura Gómez' },
                telefono: { type: 'string', nullable: true, example: '+54 9 11 5555-1234' }
            }
        } } }
    } */
    // #swagger.responses[200] = { description: 'Usuario actualizado' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[404] = { description: 'No existe o quien pide no puede verlo' }
    return editar(req, res);
}));

// activar o desactivar es de quien administra, aunque la cuenta sea la propia
router.patch('/:usuario_id', requierePermiso('GESTIONAR_CLIENTES', 'GESTIONAR_EQUIPO'), validateRequest(cambiarActivoSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Usuarios']
    // #swagger.summary = 'Activa o desactiva una cuenta. Lo hace quien administra ese tipo de usuario'
    // #swagger.parameters['usuario_id'] = { description: 'UUID del usuario' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: { activo: { type: 'boolean', example: false } }
        } } }
    } */
    // #swagger.responses[200] = { description: 'Cuenta actualizada' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[404] = { description: 'No existe o quien pide no puede verlo' }
    // #swagger.responses[409] = { description: 'La cuenta nunca definió su contraseña' }
    return cambiarActivo(req, res);
}));

export default router;

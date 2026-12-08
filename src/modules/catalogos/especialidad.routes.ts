import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { validateRequest } from '../../core/middlewares/validateRequest.ts';
import { crearEspecialidadSchema, editarEspecialidadSchema } from './catalogo.schema.ts';
import { especialidades, crearEspecialidad, editarEspecialidad } from './catalogo.controller.ts';
import { soloEmpleado, requierePermiso } from '../../core/middlewares/identidad.ts';

const router = Router();

// catalogo interno: lo ve cualquier empleado, no los clientes
router.get('/', soloEmpleado, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Lista las especialidades de los técnicos'
    // #swagger.responses[200] = { description: 'Lista de especialidades' }
    return especialidades(req, res);
}));

router.post('/', requierePermiso('GESTIONAR_CATALOGOS'), validateRequest(crearEspecialidadSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Crea una especialidad'
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                nombre: { type: 'string', example: 'Redes' },
                descripcion: { type: 'string', example: 'cableado y equipos de red' }
            }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Especialidad creada' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[409] = { description: 'Ya existe una especialidad con ese nombre' }
    return crearEspecialidad(req, res);
}));

router.put('/:especialidad_id', requierePermiso('GESTIONAR_CATALOGOS'), validateRequest(editarEspecialidadSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Catálogos']
    // #swagger.summary = 'Edita el nombre y la descripción de una especialidad'
    // #swagger.parameters['especialidad_id'] = { description: 'Id de la especialidad' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                nombre: { type: 'string', example: 'Redes' },
                descripcion: { type: 'string', nullable: true, example: 'cableado y equipos de red' }
            }
        } } }
    } */
    // #swagger.responses[200] = { description: 'Especialidad actualizada' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[404] = { description: 'Especialidad no encontrada' }
    // #swagger.responses[409] = { description: 'Ya existe una especialidad con ese nombre' }
    return editarEspecialidad(req, res);
}));

export default router;

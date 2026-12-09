import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { validateRequest } from '../../core/middlewares/validateRequest.ts';
import {
    crearEmpleadoSchema,
    asignarPermisosSchema,
    asignarEspecialidadSchema,
    listarEmpleadosSchema,
    obtenerEmpleadoSchema,
    editarEmpleadoSchema,
    quitarEspecialidadSchema,
} from './empleado.schema.ts';
import {
    crear,
    asignarPermisos,
    asignarEspecialidad,
    listar,
    obtener,
    editar,
    quitarEspecialidad,
    nombres,
} from './empleado.controller.ts';
import { autenticado, requierePermiso, empleadoPropioOPermiso } from '../../core/middlewares/identidad.ts';

const router = Router();

// el orden importa: primero validateRequest (si falla corta con 400) y despues el controller.
// asyncHandler envuelve el handler async: si algo lanza un error lo manda al errorHandler,
// asi no hace falta un try/catch en cada controller.
// los comentarios #swagger los lee swagger-autogen al correr `npm run swagger` (inciso d de la
// consigna) y tienen que ir dentro del handler: en el controller no los lee.

// altas, cambios y bajas del equipo: un tecnico no puede darse permisos ni especialidades
router.post('/', requierePermiso('GESTIONAR_EQUIPO'), validateRequest(crearEmpleadoSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Registra un empleado con su estado de empleo y su token de invitación'
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                usuario: { type: 'object', properties: {
                    email: { type: 'string', example: 'tecnico1@inelco.com' },
                    nombre_completo: { type: 'string', example: 'Martín Pérez' },
                    telefono: { type: 'string', example: '+54 9 11 5555-0000' } } },
                empleado: { type: 'object', properties: {
                    estado: { type: 'string', enum: ['activo', 'licencia', 'baja'], example: 'activo' },
                    fecha_ingreso: { type: 'string', example: '2026-03-01' } } }
            }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Empleado creado' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[409] = { description: 'El email ya está registrado' }
    return crear(req, res);
}));

router.post('/:empleado_id/permisos', requierePermiso('GESTIONAR_EQUIPO'), validateRequest(asignarPermisosSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Asigna la colección de permisos directos a un empleado (reemplaza los anteriores)'
    // #swagger.parameters['empleado_id'] = { description: 'UUID del empleado' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                permisos: { type: 'array', items: { type: 'string' },
                    example: ['VER_CONSULTAS', 'RESPONDER_CHAT', 'APROBAR_SOLUCION'] }
            }
        } } }
    } */
    // #swagger.responses[200] = { description: 'Permisos asignados' }
    // #swagger.responses[400] = { description: 'Permiso inexistente o datos inválidos' }
    // #swagger.responses[404] = { description: 'Empleado no encontrado' }
    return asignarPermisos(req, res);
}));

router.post('/:empleado_id/especialidades', requierePermiso('GESTIONAR_EQUIPO'), validateRequest(asignarEspecialidadSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Agrega una especialidad al empleado (se usa para distribuir las consultas)'
    // #swagger.parameters['empleado_id'] = { description: 'UUID del empleado' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: { especialidad_id: { type: 'number', example: 1 } }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Especialidad asignada' }
    // #swagger.responses[400] = { description: 'La especialidad no existe o datos inválidos' }
    // #swagger.responses[404] = { description: 'Empleado no encontrado' }
    // #swagger.responses[409] = { description: 'El empleado ya tiene esa especialidad' }
    return asignarEspecialidad(req, res);
}));

// ademas de quien administra el equipo, quien reparte consultas necesita ver a quien darselas
router.get('/', requierePermiso('GESTIONAR_EQUIPO', 'REASIGNAR_CONSULTAS', 'VER_TODAS_CONSULTAS'), validateRequest(listarEmpleadosSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Lista los empleados con sus permisos y especialidades, con paginación y filtros'
    // #swagger.parameters['page'] = { in: 'query', type: 'integer', description: 'Página, empieza en 0' }
    // #swagger.parameters['limit'] = { in: 'query', type: 'integer', description: 'Cantidad por página, máximo 100' }
    // #swagger.parameters['search'] = { in: 'query', type: 'string', description: 'Nombre o email' }
    // #swagger.parameters['estado'] = { in: 'query', type: 'string', enum: ['activo', 'licencia', 'baja'] }
    // #swagger.parameters['especialidad_id'] = { in: 'query', type: 'integer', description: 'Solo los que tienen esa especialidad' }
    // #swagger.parameters['permiso'] = { in: 'query', type: 'string', description: 'Código del permiso, por ejemplo VER_CONSULTAS' }
    // #swagger.responses[200] = { description: 'Lista paginada de empleados' }
    return listar(req, res);
}));

// el cliente ve quien lo atiende, en la consulta y en el chat.
// va antes de /:empleado_id para que "nombres" no se lea como un id
router.get('/nombres', autenticado, asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Nombre de cada empleado, para mostrar quien atiende'
    // #swagger.responses[200] = { description: 'Lista de id, usuario_id y nombre_completo' }
    return nombres(req, res);
}));

router.get('/:empleado_id', empleadoPropioOPermiso, validateRequest(obtenerEmpleadoSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Devuelve un empleado. Cada uno ve el suyo; GESTIONAR_EQUIPO ve todos'
    // #swagger.parameters['empleado_id'] = { description: 'UUID del empleado' }
    // #swagger.responses[200] = { description: 'Empleado con sus permisos y especialidades' }
    // #swagger.responses[404] = { description: 'No existe o quien pide no puede verlo' }
    return obtener(req, res);
}));

router.put('/:empleado_id', requierePermiso('GESTIONAR_EQUIPO'), validateRequest(editarEmpleadoSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Cambia el estado de empleo y la fecha de ingreso de un empleado'
    // #swagger.parameters['empleado_id'] = { description: 'UUID del empleado' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                estado: { type: 'string', enum: ['activo', 'licencia', 'baja'], example: 'licencia' },
                fecha_ingreso: { type: 'string', example: '2026-03-01' }
            }
        } } }
    } */
    // #swagger.responses[200] = { description: 'Empleado actualizado' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[404] = { description: 'Empleado no encontrado' }
    return editar(req, res);
}));

router.delete('/:empleado_id/especialidades/:especialidad_id', requierePermiso('GESTIONAR_EQUIPO'), validateRequest(quitarEspecialidadSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Empleados']
    // #swagger.summary = 'Quita una especialidad a un empleado'
    // #swagger.parameters['empleado_id'] = { description: 'UUID del empleado' }
    // #swagger.parameters['especialidad_id'] = { description: 'Id de la especialidad' }
    // #swagger.responses[204] = { description: 'Especialidad quitada' }
    // #swagger.responses[404] = { description: 'El empleado no existe o no tiene esa especialidad' }
    return quitarEspecialidad(req, res);
}));

export default router;

import { Router } from 'express';
import { asyncHandler } from '../../core/utils/asyncHandler.ts';
import { validateRequest } from '../../core/middlewares/validateRequest.ts';
import { crearClienteSchema, listarClientesSchema, obtenerClienteSchema, editarClienteSchema } from './cliente.schema.ts';
import { crear, listar, obtener, editar } from './cliente.controller.ts';
import { requierePermiso, clientePropioOPermiso } from '../../core/middlewares/identidad.ts';

const router = Router();

router.post('/', requierePermiso('GESTIONAR_CLIENTES'), validateRequest(crearClienteSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Clientes']
    // #swagger.summary = 'Crea un cliente con su usuario y su token de invitación'
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                usuario: { type: 'object', properties: {
                    email: { type: 'string', example: 'compras@acme.com' },
                    nombre_completo: { type: 'string', example: 'Laura Gómez' },
                    telefono: { type: 'string', example: '+54 9 11 5555-1234' } } },
                cliente: { type: 'object', properties: {
                    razon_social: { type: 'string', example: 'Acme S.A.' },
                    direccion: { type: 'string', example: 'Av. Siempreviva 742' },
                    contacto_adicional: { type: 'string', example: 'Mesa de compras' },
                    info_comercial: { type: 'string', example: 'Contrato de mantenimiento anual' } } }
            }
        } } }
    } */
    // #swagger.responses[201] = { description: 'Cliente creado' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[409] = { description: 'El email ya está registrado' }
    return crear(req, res);
}));

// la lista de todos los clientes no es de ninguno: la ve quien los administra o ve todas las consultas.
// el guardia va primero porque express ejecuta de izquierda a derecha (ver identidad.ts)
router.get('/', requierePermiso('GESTIONAR_CLIENTES', 'VER_TODAS_CONSULTAS'), validateRequest(listarClientesSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Clientes']
    // #swagger.summary = 'Lista los clientes con paginación y búsqueda'
    // #swagger.parameters['page'] = { in: 'query', type: 'integer', description: 'Página, empieza en 0' }
    // #swagger.parameters['limit'] = { in: 'query', type: 'integer', description: 'Cantidad por página, máximo 100' }
    // #swagger.parameters['search'] = { in: 'query', type: 'string', description: 'Razón social, nombre o email' }
    // #swagger.parameters['activo'] = { in: 'query', type: 'string', enum: ['true', 'false'] }
    // #swagger.responses[200] = { description: 'Lista paginada de clientes' }
    return listar(req, res);
}));

router.get('/:cliente_id', clientePropioOPermiso, validateRequest(obtenerClienteSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Clientes']
    // #swagger.summary = 'Devuelve un cliente'
    // #swagger.parameters['cliente_id'] = { description: 'UUID del cliente' }
    // #swagger.responses[200] = { description: 'Cliente' }
    // #swagger.responses[404] = { description: 'No existe o quien pide no puede verlo' }
    return obtener(req, res);
}));

// los datos comerciales los cambia quien administra clientes. la persona edita los suyos en /usuarios
router.put('/:cliente_id', requierePermiso('GESTIONAR_CLIENTES'), validateRequest(editarClienteSchema), asyncHandler(async (req, res) => {
    // #swagger.tags = ['Clientes']
    // #swagger.summary = 'Edita los datos del cliente (no los de su usuario)'
    // #swagger.parameters['cliente_id'] = { description: 'UUID del cliente' }
    /* #swagger.requestBody = {
        required: true,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: {
                razon_social: { type: 'string', example: 'Acme S.A.' },
                direccion: { type: 'string', nullable: true, example: 'Av. Siempreviva 742' },
                contacto_adicional: { type: 'string', nullable: true, example: 'Mesa de compras' },
                info_comercial: { type: 'string', nullable: true, example: 'Contrato anual' }
            }
        } } }
    } */
    // #swagger.responses[200] = { description: 'Cliente actualizado' }
    // #swagger.responses[400] = { description: 'Datos inválidos' }
    // #swagger.responses[404] = { description: 'Cliente no encontrado' }
    return editar(req, res);
}));

export default router;

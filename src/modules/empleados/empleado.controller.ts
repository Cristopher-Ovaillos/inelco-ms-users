import { type Request, type Response } from 'express';
import { sendSuccess, sendPaginated } from '../../core/utils/responseHandler.ts';
import { type ListarEmpleadosQuery } from './empleado.schema.ts';
import * as service from './empleado.service.ts';
import { identidadDe } from '../../core/middlewares/identidad.ts';

// el controller solo traduce HTTP: toma los datos del pedido, llama al service y responde.
// req.body y req.params ya llegan validados, porque pasaron antes por validateRequest.
// sendSuccess da el formato de respuesta comun { success, message, data }.
// 201 = Created (se creo algo nuevo), 200 = OK
export const crear = async (req: Request, res: Response) => {
    const empleado = await service.crearEmpleado(req.body);
    sendSuccess(res, empleado, 201, 'Empleado creado. La invitación queda pendiente de envío');
};

export const asignarPermisos = async (req: Request, res: Response) => {
    const resultado = await service.asignarPermisos(req.params.empleado_id as string, req.body.permisos, identidadDe(req));
    sendSuccess(res, resultado, 200, 'Permisos asignados');
};

export const asignarEspecialidad = async (req: Request, res: Response) => {
    const resultado = await service.asignarEspecialidad(req.params.empleado_id as string, req.body);
    sendSuccess(res, resultado, 201, 'Especialidad asignada');
};

export const listar = async (req: Request, res: Response) => {
    const q = req.query as unknown as ListarEmpleadosQuery;
    const resultado = await service.listarEmpleados(q);
    sendPaginated(res, resultado.data, resultado.page, resultado.limit, resultado.total);
};

export const obtener = async (req: Request, res: Response) => {
    const empleado = await service.obtenerEmpleado(req.params.empleado_id as string);
    sendSuccess(res, empleado);
};

export const editar = async (req: Request, res: Response) => {
    const empleado = await service.editarEmpleado(req.params.empleado_id as string, req.body);
    sendSuccess(res, empleado, 200, 'Empleado actualizado');
};

// 204 = No Content: se hizo y no hay nada que devolver
export const quitarEspecialidad = async (req: Request, res: Response) => {
    const especialidadId = req.params.especialidad_id as unknown as number;
    await service.quitarEspecialidad(req.params.empleado_id as string, especialidadId);
    res.status(204).send();
};

export const nombres = async (_req: Request, res: Response) => {
    const empleados = await service.listarNombres();
    sendSuccess(res, empleados);
};

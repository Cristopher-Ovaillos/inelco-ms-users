import { type Request, type Response } from 'express';
import { sendSuccess, sendPaginated } from '../../core/utils/responseHandler.ts';
import { type ListarClientesQuery } from './cliente.schema.ts';
import * as service from './cliente.service.ts';

export const crear = async (req: Request, res: Response) => {
    const cliente = await service.crearCliente(req.body);
    sendSuccess(res, cliente, 201, 'Cliente creado. La invitación queda pendiente de envío');
};

export const listar = async (req: Request, res: Response) => {
    const q = req.query as unknown as ListarClientesQuery;
    const resultado = await service.listarClientes(q);
    sendPaginated(res, resultado.data, resultado.page, resultado.limit, resultado.total);
};

export const obtener = async (req: Request, res: Response) => {
    const cliente = await service.obtenerCliente(req.params.cliente_id as string);
    sendSuccess(res, cliente);
};

export const editar = async (req: Request, res: Response) => {
    const cliente = await service.editarCliente(req.params.cliente_id as string, req.body);
    sendSuccess(res, cliente, 200, 'Cliente actualizado');
};

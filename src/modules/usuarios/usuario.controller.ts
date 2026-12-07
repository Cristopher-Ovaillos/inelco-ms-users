import { type Request, type Response } from 'express';
import { sendSuccess, sendPaginated } from '../../core/utils/responseHandler.ts';
import { type ListarUsuariosQuery } from './usuario.schema.ts';
import * as service from './usuario.service.ts';

export const listar = async (req: Request, res: Response) => {
    const q = req.query as unknown as ListarUsuariosQuery;
    const resultado = await service.listarUsuarios(q);
    sendPaginated(res, resultado.data, resultado.page, resultado.limit, resultado.total);
};

export const obtener = async (req: Request, res: Response) => {
    const usuario = await service.obtenerUsuario(req.params.usuario_id as string);
    sendSuccess(res, usuario);
};

export const editar = async (req: Request, res: Response) => {
    const usuario = await service.editarUsuario(req.params.usuario_id as string, req.body);
    sendSuccess(res, usuario, 200, 'Usuario actualizado');
};

export const cambiarActivo = async (req: Request, res: Response) => {
    const usuario = await service.cambiarActivo(req.params.usuario_id as string, req.body.activo);
    sendSuccess(res, usuario, 200, 'Estado de la cuenta actualizado');
};

import { type Request, type Response } from 'express';
import { sendSuccess, sendPaginated } from '../../core/utils/responseHandler.ts';
import { type ListarUsuariosQuery } from './usuario.schema.ts';
import * as service from './usuario.service.ts';
import { identidadDe, tiene } from '../../core/middlewares/identidad.ts';

export const listar = async (req: Request, res: Response) => {
    const q = req.query as unknown as ListarUsuariosQuery;
    // en /clientes y /empleados alcanza con el guardia de la ruta, porque cada lista tiene un solo tipo.
    // esta lista mezcla clientes y empleados, y el guardia deja entrar con cualquiera de los dos permisos.
    // por eso aca se decide que filas ve cada uno:
    //   solo GESTIONAR_CLIENTES -> clientes
    //   solo GESTIONAR_EQUIPO   -> empleados
    //   los dos                 -> todos (no entra en ningun if)
    const identidad = identidadDe(req);
    const administraClientes = tiene(identidad, 'GESTIONAR_CLIENTES');
    const administraEmpleados = tiene(identidad, 'GESTIONAR_EQUIPO');

    // se pisa el filtro: aunque pida ?tipo=empleado en la direccion, ve clientes
    if (administraClientes && !administraEmpleados) {
        q.tipo = 'cliente';
    }
    if (administraEmpleados && !administraClientes) {
        q.tipo = 'empleado';
    }
    const resultado = await service.listarUsuarios(q);
    sendPaginated(res, resultado.data, resultado.page, resultado.limit, resultado.total);
};

export const obtener = async (req: Request, res: Response) => {
    const usuario = await service.obtenerUsuario(req.params.usuario_id as string, identidadDe(req));
    sendSuccess(res, usuario);
};

export const editar = async (req: Request, res: Response) => {
    const usuario = await service.editarUsuario(req.params.usuario_id as string, req.body, identidadDe(req));
    sendSuccess(res, usuario, 200, 'Usuario actualizado');
};

export const cambiarActivo = async (req: Request, res: Response) => {
    const usuario = await service.cambiarActivo(req.params.usuario_id as string, req.body.activo, identidadDe(req));
    sendSuccess(res, usuario, 200, 'Estado de la cuenta actualizado');
};

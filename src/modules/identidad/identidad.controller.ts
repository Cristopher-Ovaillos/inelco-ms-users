import { type Request, type Response } from 'express';
import { sendSuccess } from '../../core/utils/responseHandler.ts';
import * as service from './identidad.service.ts';

// express ya decodifica el %7C de la URL, asi que req.params.sub llega como auth0|abc123
export const obtenerPorSub = async (req: Request, res: Response) => {
    const identidad = await service.obtenerIdentidadPorSub(req.params.sub as string);
    sendSuccess(res, identidad);
};

export const unir = async (req: Request, res: Response) => {
    const identidad = await service.unirIdentidad(req.params.sub as string, req.body.email);
    sendSuccess(res, identidad);
};

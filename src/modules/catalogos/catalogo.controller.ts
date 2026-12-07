import { type Request, type Response } from "express";
import { sendSuccess } from "../../core/utils/responseHandler.ts";


import * as service from './catalogo.service.ts';
//los services siempre asincronos

export const permisos = async (_req:Request,res:Response) =>{
    sendSuccess(res, await service.listarPermisos());
}

export const especialidades = async (_req:Request,res:Response) =>{
    sendSuccess(res, await service.listarEspecialidades());
}

export const estadosEmpleo = async (_req: Request, res: Response) => {
    sendSuccess(res, service.listarEstadosEmpleo());
};

export const crearEspecialidad = async (req: Request, res: Response) => {
    const especialidad = await service.crearEspecialidad(req.body);
    sendSuccess(res, especialidad, 201, 'Especialidad creada');
};

export const editarEspecialidad = async (req: Request, res: Response) => {
    const especialidad = await service.editarEspecialidad(req.params.especialidad_id as unknown as number, req.body);
    sendSuccess(res, especialidad, 200, 'Especialidad actualizada');
};

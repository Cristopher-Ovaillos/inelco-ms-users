//estandarizar respuestas https exitosas

import {type Response} from 'express';
import {type ApiSuccessResponse} from '../../types/api.ts';

export const sendSuccess =<T>(
    res:Response,
    data:T,
    statusCode:number=200,
    message?:string
):Response =>{
    const response: ApiSuccessResponse<T> = {
        success: true,
        ...(message && {message}),
        data,
    };
    return res.status(statusCode).json(response);
}

// respuesta de las listas paginadas: { success, data, pagination }
export const sendPaginated = <T>(
    res: Response,
    data: T[],
    page: number,
    limit: number,
    total: number,
): Response => {
    // Math.ceil redondea para arriba: 5 filas con limit 2 son 3 paginas
    const totalPages = Math.ceil(total / limit);
    const response: ApiSuccessResponse<T[]> = {
        success: true,
        data: data,
        pagination: {
            page: page,
            limit: limit,
            total: total,
            totalPages: totalPages,
        },
    };
    return res.status(200).json(response);
};

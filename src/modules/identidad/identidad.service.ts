import { AppError } from '../../core/errors/AppError.ts';
import * as repository from './identidad.repository.ts';
import { toIdentidadDto } from './identidad.mapper.ts';

// devuelve la identidad de la persona unida a ese sub. si nadie esta unido responde 404:
// la cuenta existe en el proveedor pero no es de Inelco todavia.
// si la cuenta esta deshabilitada se devuelve igual con activo en false: decidir que hacer con eso le toca a quien pregunta
export const obtenerIdentidadPorSub = async (sub: string) => {
    const fila = await repository.buscarIdentidadPorSub(sub);
    if (!fila) {
        throw new AppError('No hay un usuario unido a esa identidad', 404, true);
    }
    return toIdentidadDto(fila);
};

// si no habia a quien unir, la busqueda de abajo responde 404
export const unirIdentidad = async (sub: string, email: string) => {
    await repository.unirPorEmail(sub, email);
    return obtenerIdentidadPorSub(sub);
};

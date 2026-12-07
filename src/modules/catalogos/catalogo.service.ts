import { AppError } from '../../core/errors/AppError.ts';
import { ESTADOS_EMPLEO } from '../empleados/empleado.enums.ts';
import { type CrearEspecialidadDto, type EditarEspecialidadDto } from './catalogo.schema.ts';
import * as repository from './catalogo.repository.ts';

export const listarPermisos = () => {
    return repository.listarPermisos();
}

export const listarEspecialidades = () => {
    return repository.listarEspecialidades();
}


export const listarEstadosEmpleo = () => {
    return [...ESTADOS_EMPLEO];
};

export const crearEspecialidad = async (dto: CrearEspecialidadDto) => {
    let descripcion: string | null = null;
    if (dto.descripcion) {
        descripcion = dto.descripcion;
    }
    try {
        return await repository.crearEspecialidad(dto.nombre, descripcion);
    } catch (error) {
        // 23505 = violacion de UNIQUE en postgres: ya hay una especialidad con ese nombre
        if ((error as { code?: string }).code === '23505') {
            throw new AppError('Ya existe una especialidad con ese nombre', 409, true);
        }
        throw error;
    }
};

export const editarEspecialidad = async (id: number, dto: EditarEspecialidadDto) => {
    let especialidad = null;
    try {
        especialidad = await repository.actualizarEspecialidad(id, dto.nombre, dto.descripcion);
    } catch (error) {
        if ((error as { code?: string }).code === '23505') {
            throw new AppError('Ya existe una especialidad con ese nombre', 409, true);
        }
        throw error;
    }
    if (!especialidad) {
        throw new AppError('Especialidad no encontrada', 404, true);
    }
    return especialidad;
};

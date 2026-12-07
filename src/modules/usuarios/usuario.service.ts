import { AppError } from '../../core/errors/AppError.ts';
import { type ListarUsuariosQuery, type EditarUsuarioDto } from './usuario.schema.ts';
import * as repository from './usuario.repository.ts';
import { type UsuarioDetalleRow } from './usuario.repository.ts';
import { toUsuarioDto } from './usuario.mapper.ts';

// busca el usuario; si no existe responde 404
const obtenerUsuarioExistente = async (usuarioId: string) => {
    const usuario = await repository.buscarUsuarioPorId(usuarioId);
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404, true);
    }
    return usuario;
};

export const listarUsuarios = async (q: ListarUsuariosQuery) => {
    const offset = q.page * q.limit;
    const { filas, total } = await repository.listarUsuarios(q, offset);
    const data = filas.map(toUsuarioDto);
    return { data: data, page: q.page, limit: q.limit, total: total };
};

export const obtenerUsuario = async (usuarioId: string) => {
    const usuario = await obtenerUsuarioExistente(usuarioId);
    return toUsuarioDto(usuario);
};

export const editarUsuario = async (usuarioId: string, dto: EditarUsuarioDto) => {
    await obtenerUsuarioExistente(usuarioId);
    await repository.actualizarUsuario(usuarioId, dto);
    return recargarUsuario(usuarioId);
};

// activar o desactivar una cuenta
export const cambiarActivo = async (usuarioId: string, activo: boolean) => {
    const usuario = await obtenerUsuarioExistente(usuarioId);
    // una cuenta que todavia no definio su contraseña no se puede activar ni desactivar:
    // primero tiene que usar su invitacion
    if (!usuario.tiene_password) {
        throw new AppError('La cuenta todavía no se activó y no tiene contraseña', 409, true);
    }
    await repository.cambiarActivo(usuarioId, activo);
    return recargarUsuario(usuarioId);
};

// despues de un UPDATE se vuelve a leer el usuario para devolverlo completo
const recargarUsuario = async (usuarioId: string) => {
    const usuario = await repository.buscarUsuarioPorId(usuarioId);
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404, true);
    }
    return toUsuarioDto(usuario);
};

import { AppError } from '../../core/errors/AppError.ts';
import { type ListarUsuariosQuery, type EditarUsuarioDto } from './usuario.schema.ts';
import * as repository from './usuario.repository.ts';
import { type UsuarioDetalleRow } from './usuario.repository.ts';
import { toUsuarioDto } from './usuario.mapper.ts';
import { type Identidad, tiene } from '../../core/middlewares/identidad.ts';

// busca el usuario; si no existe responde 404
const obtenerUsuarioExistente = async (usuarioId: string) => {
    const usuario = await repository.buscarUsuarioPorId(usuarioId);
    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404, true);
    }
    return usuario;
};

// en /usuarios/:id el permiso que corresponde depende de si es cliente o empleado,
// y eso se sabe recien al leerlo. por eso este control va en el service y no en la ruta
const comprobarAcceso = (identidad: Identidad, usuario: UsuarioDetalleRow) => {
    if (usuario.id === identidad.usuarioId) {
        return;
    }
    if (usuario.tipo === 'cliente' && tiene(identidad, 'GESTIONAR_CLIENTES')) {
        return;
    }
    if (usuario.tipo === 'empleado' && tiene(identidad, 'GESTIONAR_EQUIPO')) {
        return;
    }
    throw new AppError('Usuario no encontrado', 404, true);
};

export const listarUsuarios = async (q: ListarUsuariosQuery) => {
    const offset = q.page * q.limit;
    const { filas, total } = await repository.listarUsuarios(q, offset);
    const data = filas.map(toUsuarioDto);
    return { data: data, page: q.page, limit: q.limit, total: total };
};

export const obtenerUsuario = async (usuarioId: string, identidad: Identidad) => {
    const usuario = await obtenerUsuarioExistente(usuarioId);
    comprobarAcceso(identidad, usuario);
    return toUsuarioDto(usuario);
};

export const editarUsuario = async (usuarioId: string, dto: EditarUsuarioDto, identidad: Identidad) => {
    const usuario = await obtenerUsuarioExistente(usuarioId);
    comprobarAcceso(identidad, usuario);
    await repository.actualizarUsuario(usuarioId, dto);
    return recargarUsuario(usuarioId);
};

// activar o desactivar una cuenta
export const cambiarActivo = async (usuarioId: string, activo: boolean, identidad: Identidad) => {
    const usuario = await obtenerUsuarioExistente(usuarioId);
    comprobarAcceso(identidad, usuario);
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

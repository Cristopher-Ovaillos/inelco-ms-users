import { db } from '../../config/database.ts';
import { type ListarUsuariosQuery, type EditarUsuarioDto } from './usuario.schema.ts';

export interface UsuarioDetalleRow {
    id: string;
    email: string;
    nombre_completo: string;
    telefono: string | null;
    activo: boolean;
    last_login: Date | null;
    fecha_creacion: Date;
    fecha_actualizacion: Date;
    tipo: 'cliente' | 'empleado';
    cliente_id: string | null;
    empleado_id: string | null;
    // true si ya definio su contraseña. no sale en la respuesta, solo sirve para decidir
    tiene_password: boolean;
}

// un usuario es cliente si tiene fila en clientes y empleado si la tiene en empleados.
// los dos LEFT JOIN traen esas filas cuando existen (y NULL cuando no)
const COLUMNAS_USUARIO =
    'u.id, u.email, u.nombre_completo, u.telefono, u.activo, u.last_login,' +
    ' u.fecha_creacion, u.fecha_actualizacion,' +
    " CASE WHEN c.id IS NOT NULL THEN 'cliente' ELSE 'empleado' END AS tipo," +
    ' c.id AS cliente_id, e.id AS empleado_id,' +
    ' (u.password_hash IS NOT NULL) AS tiene_password';
const TABLAS_USUARIO =
    ' FROM usuarios u' +
    ' LEFT JOIN clientes c ON c.usuario_id = u.id' +
    ' LEFT JOIN empleados e ON e.usuario_id = u.id';

export const listarUsuarios = async (q: ListarUsuariosQuery, offset: number) => {
    let where = ' WHERE TRUE';
    if (q.search) {
        where +=
            " AND (u.nombre_completo ILIKE '%' || $<search> || '%'" +
            " OR u.email ILIKE '%' || $<search> || '%')";
    }
    if (q.activo !== undefined) {
        where += ' AND u.activo = $<activo>';
    }
    if (q.tipo === 'cliente') {
        where += ' AND c.id IS NOT NULL';
    }
    if (q.tipo === 'empleado') {
        where += ' AND e.id IS NOT NULL';
    }

    const valores = { search: q.search, activo: q.activo, limit: q.limit, offset: offset };

    const filas = await db.any<UsuarioDetalleRow>(
        'SELECT ' + COLUMNAS_USUARIO + TABLAS_USUARIO + where +
        ' ORDER BY u.nombre_completo, u.id LIMIT $<limit> OFFSET $<offset>',
        valores
    );
    // COUNT vuelve como texto (es bigint): se pasa a numero
    const resultado = await db.one<{ total: string }>('SELECT COUNT(*) AS total' + TABLAS_USUARIO + where, valores);

    return { filas, total: Number(resultado.total) };
};

export const buscarUsuarioPorId = (id: string) => {
    return db.oneOrNone<UsuarioDetalleRow>(
        'SELECT ' + COLUMNAS_USUARIO + TABLAS_USUARIO + ' WHERE u.id = $1',
        [id]
    );
};

export const actualizarUsuario = async (id: string, dto: EditarUsuarioDto) => {
    await db.none(
        `UPDATE usuarios
         SET nombre_completo = $2, telefono = $3, fecha_actualizacion = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [id, dto.nombre_completo, dto.telefono]
    );
};

export const cambiarActivo = async (id: string, activo: boolean) => {
    await db.none(
        'UPDATE usuarios SET activo = $2, fecha_actualizacion = CURRENT_TIMESTAMP WHERE id = $1',
        [id, activo]
    );
};

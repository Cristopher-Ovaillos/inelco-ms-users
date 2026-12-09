import { db } from '../../config/database.ts';

export interface IdentidadRow {
    usuario_id: string;
    email: string;
    nombre_completo: string;
    activo: boolean;
    tipo: 'cliente' | 'empleado';
    cliente_id: string | null;
    empleado_id: string | null;
    permisos: string[];
    especialidades: number[];
}

// busca a la persona por el identificador que le dio el proveedor (el sub del token).
// una sola consulta trae todo lo que hace falta para autorizarla.
// los permisos estan en filas sueltas (empleado_permisos): array_agg las junta en una lista,
// FILTER descarta el null que aparece cuando no tiene ninguno (un cliente) y COALESCE devuelve lista vacia en vez de null.
// permisos y especialidades se unen a la vez: cada permiso se repite por cada especialidad (y al reves), por eso DISTINCT
export const buscarIdentidadPorSub = (sub: string) => {
    return db.oneOrNone<IdentidadRow>(
        `SELECT u.id AS usuario_id, u.email, u.nombre_completo, u.activo,
                CASE WHEN c.id IS NOT NULL THEN 'cliente' ELSE 'empleado' END AS tipo,
                c.id AS cliente_id, e.id AS empleado_id,
                COALESCE(array_agg(DISTINCT p.codigo) FILTER (WHERE p.codigo IS NOT NULL), '{}') AS permisos,
                COALESCE(array_agg(DISTINCT ee.especialidad_id) FILTER (WHERE ee.especialidad_id IS NOT NULL), '{}') AS especialidades
         FROM usuarios u
         LEFT JOIN clientes c ON c.usuario_id = u.id
         LEFT JOIN empleados e ON e.usuario_id = u.id
         LEFT JOIN empleado_permisos ep ON ep.empleado_id = e.id
         LEFT JOIN permisos p ON p.id = ep.permiso_id
         LEFT JOIN empleado_especialidades ee ON ee.empleado_id = e.id
         WHERE u.external_identity_id = $1
         GROUP BY u.id, c.id, e.id`,
        [sub]
    );
};

// une la cuenta de Auth0 con el usuario de ese correo. los usuarios nacen inactivos, asi que aca se activan.
// solo si nunca se unio: una cuenta ya unida no cambia de dueño ni se reactiva sola
export const unirPorEmail = (sub: string, email: string) => {
    return db.none(
        `UPDATE usuarios SET external_identity_id = $1, activo = TRUE
         WHERE LOWER(email) = LOWER($2) AND external_identity_id IS NULL`,
        [sub, email]
    );
};

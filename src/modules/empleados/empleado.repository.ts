import { db } from '../../config/database.ts';
import { type CrearEmpleadoDto, type ListarEmpleadosQuery, type EditarEmpleadoDto } from './empleado.schema.ts';

// "row" = una fila tal como la devuelve la base, con los nombres de las columnas.
// sirve para que TypeScript conozca la forma de cada resultado.
export interface UsuarioRow {
    id: string;
    email: string;
    nombre_completo: string;
    telefono: string | null; // null porque la columna acepta NULL
    activo: boolean;
}

export interface EmpleadoRow {
    id: string;
    estado_empleo: string;
    fecha_ingreso: string;
}

export interface PermisoRow {
    id: number;
    codigo: string;
}

export interface EspecialidadRow {
    id: number;
    nombre: string;
}

// db.tx abre una transaccion: usuario, empleado e invitacion se guardan juntos (COMMIT)
// o, si algo falla, no se guarda nada (ROLLBACK). Es la atomicidad (la A de ACID) del Ejercicio 11.
// "t" es la conexion de esa transaccion: hay que usar t y no db adentro.
export const crearEmpleadoConInvitacion = (dto: CrearEmpleadoDto, token: string, expiracion: Date) =>
    db.tx(async (t) => {
        // t.one espera exactamente una fila. RETURNING devuelve lo insertado sin hacer otro SELECT.
        // la cuenta nace con activo en false y sin password: se completan al usar el token.
        const usuario = await t.one<UsuarioRow>(
            `INSERT INTO usuarios (email, nombre_completo, telefono)
             VALUES ($1, $2, $3)
             RETURNING id, email, nombre_completo, telefono, activo`,
            [dto.usuario.email, dto.usuario.nombre_completo, dto.usuario.telefono ?? null]
            // ?? null: si el campo opcional no vino, se guarda NULL
        );

        // empleado es una especializacion de usuario (ISA del MER): se enlaza por usuario_id.
        // to_char devuelve la fecha como texto 'YYYY-MM-DD'. Sin eso, pg la convierte en un Date de
        // JavaScript y por la zona horaria puede mostrar el dia anterior.
        const empleado = await t.one<EmpleadoRow>(
            `INSERT INTO empleados (usuario_id, estado_empleo, fecha_ingreso)
             VALUES ($1, $2, $3)
             RETURNING id, estado_empleo, to_char(fecha_ingreso, 'YYYY-MM-DD') AS fecha_ingreso`,
            [usuario.id, dto.empleado.estado, dto.empleado.fecha_ingreso]
        );

        await t.none(
            'INSERT INTO tokens_invitacion (usuario_id, token, fecha_expiracion) VALUES ($1, $2, $3)',
            [usuario.id, token, expiracion]
        );

        return { usuario, empleado };
    });

// oneOrNone: devuelve la fila o null si no existe
export const existeEmpleado = (empleadoId: string) =>
    db.oneOrNone<{ id: string }>('SELECT id FROM empleados WHERE id = $1', [empleadoId]);

// $1:csv de pg-promise convierte el array en 'a','b','c' para el IN (...).
// los valores van como parametros, no pegados en el texto: asi se evita la inyeccion SQL
export const buscarPermisosPorCodigo = (codigos: string[]) =>
    db.any<PermisoRow>('SELECT id, codigo FROM permisos WHERE codigo IN ($1:csv)', [codigos]);

// "asignar la coleccion" = dejar al empleado exactamente con estos permisos.
// borrar los anteriores e insertar los nuevos va en una transaccion: si falla un insert,
// el empleado no se queda sin permisos
export const reemplazarPermisos = (empleadoId: string, permisoIds: number[]) =>
    db.tx(async (t) => {
        await t.none('DELETE FROM empleado_permisos WHERE empleado_id = $1', [empleadoId]);
        for (const permisoId of permisoIds) {
            await t.none(
                'INSERT INTO empleado_permisos (empleado_id, permiso_id) VALUES ($1, $2)',
                [empleadoId, permisoId]
            );
        }
    });

export const buscarEspecialidadPorId = (especialidadId: number) =>
    db.oneOrNone<EspecialidadRow>('SELECT id, nombre FROM especialidades WHERE id = $1', [especialidadId]);

// t.none / db.none: no se espera ninguna fila de vuelta
export const asignarEspecialidad = (empleadoId: string, especialidadId: number) =>
    db.none(
        'INSERT INTO empleado_especialidades (empleado_id, especialidad_id) VALUES ($1, $2)',
        [empleadoId, especialidadId]
    );

export interface EspecialidadDetalleRow {
    id: number;
    nombre: string;
    descripcion: string | null;
}

// un empleado tal como lo devuelven los GET y el PUT: sus datos, los de su usuario,
// sus permisos (codigos) y sus especialidades
export interface EmpleadoDetalleRow {
    id: string;
    usuario_id: string;
    email: string;
    nombre_completo: string;
    telefono: string | null;
    activo: boolean;
    estado_empleo: string;
    fecha_ingreso: string;
    permisos: string[];
    especialidades: EspecialidadDetalleRow[];
}

// los permisos y las especialidades salen de dos subconsultas, una fila por empleado.
// array_agg arma el arreglo de codigos y json_agg el de objetos. COALESCE devuelve un
// arreglo vacio cuando el empleado no tiene ninguno, en vez de NULL
const COLUMNAS_EMPLEADO =
    'e.id, e.usuario_id, u.email, u.nombre_completo, u.telefono, u.activo, e.estado_empleo,' +
    " to_char(e.fecha_ingreso, 'YYYY-MM-DD') AS fecha_ingreso," +
    ' COALESCE((SELECT array_agg(p.codigo ORDER BY p.codigo)' +
    '   FROM empleado_permisos ep JOIN permisos p ON p.id = ep.permiso_id' +
    '   WHERE ep.empleado_id = e.id), ARRAY[]::varchar[]) AS permisos,' +
    " COALESCE((SELECT json_agg(json_build_object('id', es.id, 'nombre', es.nombre, 'descripcion', es.descripcion)" +
    '   ORDER BY es.nombre)' +
    '   FROM empleado_especialidades ee JOIN especialidades es ON es.id = ee.especialidad_id' +
    "   WHERE ee.empleado_id = e.id), '[]'::json) AS especialidades";
const TABLAS_EMPLEADO = ' FROM empleados e JOIN usuarios u ON u.id = e.usuario_id';

export const listarEmpleados = async (q: ListarEmpleadosQuery, offset: number) => {
    let where = ' WHERE TRUE';
    if (q.search) {
        where +=
            " AND (u.nombre_completo ILIKE '%' || $<search> || '%'" +
            " OR u.email ILIKE '%' || $<search> || '%')";
    }
    if (q.estado) {
        where += ' AND e.estado_empleo = $<estado>::tipo_estado_empleo';
    }
    if (q.especialidad_id) {
        where +=
            ' AND EXISTS (SELECT 1 FROM empleado_especialidades ee' +
            ' WHERE ee.empleado_id = e.id AND ee.especialidad_id = $<especialidad_id>)';
    }
    if (q.permiso) {
        where +=
            ' AND EXISTS (SELECT 1 FROM empleado_permisos ep JOIN permisos p ON p.id = ep.permiso_id' +
            ' WHERE ep.empleado_id = e.id AND p.codigo = $<permiso>)';
    }

    const valores = {
        search: q.search,
        estado: q.estado,
        especialidad_id: q.especialidad_id,
        permiso: q.permiso,
        limit: q.limit,
        offset: offset,
    };

    const filas = await db.any<EmpleadoDetalleRow>(
        'SELECT ' + COLUMNAS_EMPLEADO + TABLAS_EMPLEADO + where +
        ' ORDER BY u.nombre_completo, e.id LIMIT $<limit> OFFSET $<offset>',
        valores
    );
    // COUNT vuelve como texto (es bigint): se pasa a numero
    const resultado = await db.one<{ total: string }>('SELECT COUNT(*) AS total' + TABLAS_EMPLEADO + where, valores);

    return { filas, total: Number(resultado.total) };
};

export const buscarEmpleadoPorId = (id: string) => {
    return db.oneOrNone<EmpleadoDetalleRow>(
        'SELECT ' + COLUMNAS_EMPLEADO + TABLAS_EMPLEADO + ' WHERE e.id = $1',
        [id]
    );
};

// devuelve true si el empleado existia y se actualizo
export const actualizarEmpleado = async (id: string, dto: EditarEmpleadoDto) => {
    const actualizado = await db.oneOrNone<{ id: string }>(
        `UPDATE empleados SET estado_empleo = $2, fecha_ingreso = $3
         WHERE id = $1
         RETURNING id`,
        [id, dto.estado, dto.fecha_ingreso]
    );
    return actualizado !== null;
};

// devuelve true si el empleado tenia esa especialidad y se la quito
export const quitarEspecialidad = async (empleadoId: string, especialidadId: number) => {
    const borrada = await db.oneOrNone<{ empleado_id: string }>(
        `DELETE FROM empleado_especialidades
         WHERE empleado_id = $1 AND especialidad_id = $2
         RETURNING empleado_id`,
        [empleadoId, especialidadId]
    );
    return borrada !== null;
};

// solo lo necesario para mostrar quien atiende: sin correo, telefono ni permisos
export interface NombreEmpleadoRow {
    id: string;
    usuario_id: string;
    nombre_completo: string;
}

export const listarNombres = () =>
    db.any<NombreEmpleadoRow>(
        `SELECT e.id, e.usuario_id, u.nombre_completo
         FROM empleados e
         JOIN usuarios u ON u.id = e.usuario_id
         ORDER BY u.nombre_completo`
    );

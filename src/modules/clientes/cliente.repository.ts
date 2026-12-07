import { db } from '../../config/database.ts';
import { type CrearClienteDto, type ListarClientesQuery, type EditarClienteDto } from './cliente.schema.ts';


export interface UsuarioRow {
    id: string;
    email: string;
    nombre_completo: string;
    telefono: string | null;
    activo: boolean;
}

export interface ClienteRow {
    id: string;
    razon_social: string;
    direccion: string | null;
    contacto_adicional: string | null;
    info_comercial: string | null;
}

// en este endpoint se involucra tres insercciones
/**
 * 1- para inserccion para el usuario que representa la superclase
 * 2- una vez definido el usuario, podemos definir la subclase.
 * 3. generamos un token de invitacion
 */
// debemos evitar que si una falla no genere inconsistencia ni datos redundantes o huerfanos, es por eso que debemos hacer uso de una transaccion

//parametros de la funcion, dto validado con ayuda de zod, texto de token de invitacion, y la expiracion 
// tx es propio de la depednencia de postgres, singifica transaccion, (t)seria la conexion de esa transaccion
export const crearClienteConInvitacion = (dto: CrearClienteDto, token: string, expiracion: Date) =>
    db.tx(async (t) => {
        //.one esperamos una sola fila
        const usuario = await t.one<UsuarioRow>(
            `INSERT INTO usuarios (email, nombre_completo, telefono)
             VALUES ($1, $2, $3)
             RETURNING id, email, nombre_completo, telefono, activo`,
            [dto.usuario.email, dto.usuario.nombre_completo, dto.usuario.telefono ?? null]
        );

        const cliente = await t.one<ClienteRow>(
            `INSERT INTO clientes (usuario_id, razon_social, direccion, contacto_adicional, info_comercial)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, razon_social, direccion, contacto_adicional, info_comercial`,
            [usuario.id, dto.cliente.razon_social, dto.cliente.direccion ?? null,
            dto.cliente.contacto_adicional ?? null, dto.cliente.info_comercial ?? null]
        );

        await t.none(
            `INSERT INTO tokens_invitacion (usuario_id, token, fecha_expiracion) VALUES ($1, $2, $3)`,
            [usuario.id, token, expiracion]
        );

        return { usuario, cliente };
    });

// un cliente tal como lo devuelven los GET y el PUT: sus datos mas los de su usuario
export interface ClienteDetalleRow {
    id: string;
    usuario_id: string;
    email: string;
    nombre_completo: string;
    telefono: string | null;
    activo: boolean;
    razon_social: string;
    direccion: string | null;
    contacto_adicional: string | null;
    info_comercial: string | null;
}

const COLUMNAS_CLIENTE =
    'c.id, c.usuario_id, u.email, u.nombre_completo, u.telefono, u.activo,' +
    ' c.razon_social, c.direccion, c.contacto_adicional, c.info_comercial';
const TABLAS_CLIENTE = ' FROM clientes c JOIN usuarios u ON u.id = c.usuario_id';

export const listarClientes = async (q: ListarClientesQuery, offset: number) => {
    // las condiciones se agregan de a una: solo entra la que el pedido trae
    let where = ' WHERE TRUE';
    if (q.search) {
        where +=
            " AND (c.razon_social ILIKE '%' || $<search> || '%'" +
            " OR u.nombre_completo ILIKE '%' || $<search> || '%'" +
            " OR u.email ILIKE '%' || $<search> || '%')";
    }
    if (q.activo !== undefined) {
        where += ' AND u.activo = $<activo>';
    }

    const valores = { search: q.search, activo: q.activo, limit: q.limit, offset: offset };

    const filas = await db.any<ClienteDetalleRow>(
        'SELECT ' + COLUMNAS_CLIENTE + TABLAS_CLIENTE + where +
        ' ORDER BY c.razon_social, c.id LIMIT $<limit> OFFSET $<offset>',
        valores
    );
    // COUNT vuelve como texto (es bigint): se pasa a numero
    const resultado = await db.one<{ total: string }>('SELECT COUNT(*) AS total' + TABLAS_CLIENTE + where, valores);

    return { filas, total: Number(resultado.total) };
};

export const buscarClientePorId = (id: string) => {
    return db.oneOrNone<ClienteDetalleRow>(
        'SELECT ' + COLUMNAS_CLIENTE + TABLAS_CLIENTE + ' WHERE c.id = $1',
        [id]
    );
};

// devuelve true si el cliente existia y se actualizo
export const actualizarCliente = async (id: string, dto: EditarClienteDto) => {
    const actualizado = await db.oneOrNone<{ id: string }>(
        `UPDATE clientes
         SET razon_social = $2, direccion = $3, contacto_adicional = $4, info_comercial = $5
         WHERE id = $1
         RETURNING id`,
        [id, dto.razon_social, dto.direccion, dto.contacto_adicional, dto.info_comercial]
    );
    return actualizado !== null;
};

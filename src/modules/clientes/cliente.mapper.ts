import { type UsuarioRow, type ClienteRow, type ClienteDetalleRow } from './cliente.repository.ts';

export const toClienteDto = (usuario: UsuarioRow, cliente: ClienteRow, token: string, expiracion: Date) => ({
    id: cliente.id, // el que usan los otros servicios como cliente_id
    usuario_id: usuario.id,
    email: usuario.email,
    nombre_completo: usuario.nombre_completo,
    telefono: usuario.telefono,
    activo: usuario.activo,
    razon_social: cliente.razon_social,
    direccion: cliente.direccion,
    contacto_adicional: cliente.contacto_adicional,
    info_comercial: cliente.info_comercial,
    invitacion: { token, expira: expiracion.toISOString() },
});

// cliente de los GET y el PUT: sin invitacion, porque esa solo existe al crearlo
export const toClienteDetalleDto = (fila: ClienteDetalleRow) => ({
    id: fila.id,
    usuario_id: fila.usuario_id,
    email: fila.email,
    nombre_completo: fila.nombre_completo,
    telefono: fila.telefono,
    activo: fila.activo,
    razon_social: fila.razon_social,
    direccion: fila.direccion,
    contacto_adicional: fila.contacto_adicional,
    info_comercial: fila.info_comercial,
});

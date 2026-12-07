import { type UsuarioDetalleRow } from './usuario.repository.ts';

// las fechas salen de la base como Date y la API las devuelve como texto ISO.
// tiene_password no se devuelve: es solo para que el service decida
export const toUsuarioDto = (fila: UsuarioDetalleRow) => {
    let lastLogin: string | null = null;
    if (fila.last_login) {
        lastLogin = fila.last_login.toISOString();
    }

    return {
        id: fila.id,
        email: fila.email,
        nombre_completo: fila.nombre_completo,
        telefono: fila.telefono,
        activo: fila.activo,
        last_login: lastLogin,
        fecha_creacion: fila.fecha_creacion.toISOString(),
        fecha_actualizacion: fila.fecha_actualizacion.toISOString(),
        tipo: fila.tipo,
        cliente_id: fila.cliente_id,
        empleado_id: fila.empleado_id,
    };
};

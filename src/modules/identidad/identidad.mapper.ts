import { type IdentidadRow } from './identidad.repository.ts';

// lo que recibe el gateway para armar las cabeceras: solo lo que sirve para autorizar,
// sin fechas ni telefono
export interface IdentidadDto {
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

export const toIdentidadDto = (fila: IdentidadRow): IdentidadDto => {
    return {
        usuario_id: fila.usuario_id,
        email: fila.email,
        nombre_completo: fila.nombre_completo,
        activo: fila.activo,
        tipo: fila.tipo,
        cliente_id: fila.cliente_id,
        empleado_id: fila.empleado_id,
        permisos: fila.permisos,
        especialidades: fila.especialidades,
    };
};

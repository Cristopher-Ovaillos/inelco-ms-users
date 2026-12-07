import { z } from 'zod';
import { booleanoQuery, paginacionQuery } from '../../core/utils/query.ts';

// el id del usuario viaja en la URL: si no es un UUID se corta con 400 antes de tocar la base
const usuarioIdParam = z.object({
    usuario_id: z.uuid('El id del usuario debe ser un UUID'),
});

export const listarUsuariosSchema = z.object({
    query: z.object({
        ...paginacionQuery,
        activo: booleanoQuery.optional(),
        tipo: z.enum(['cliente', 'empleado'], 'El tipo debe ser cliente o empleado').optional(),
        // busca en nombre o email
        search: z.string().min(1).max(150).optional(),
    }),
});

export const obtenerUsuarioSchema = z.object({
    params: usuarioIdParam,
});

export const editarUsuarioSchema = z.object({
    params: usuarioIdParam,
    body: z.object({
        nombre_completo: z.string().min(1, 'El nombre es obligatorio').max(150),
        // null borra el telefono
        telefono: z.string().max(50).nullable(),
    }),
});

export const cambiarActivoSchema = z.object({
    params: usuarioIdParam,
    body: z.object({
        activo: z.boolean('activo debe ser true o false'),
    }),
});

export type ListarUsuariosQuery = z.infer<typeof listarUsuariosSchema>['query'];
export type EditarUsuarioDto = z.infer<typeof editarUsuarioSchema>['body'];

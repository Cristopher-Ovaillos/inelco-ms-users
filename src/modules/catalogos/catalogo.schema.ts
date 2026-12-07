import { z } from 'zod';

const especialidadIdParam = z.object({
    especialidad_id: z.coerce.number('La especialidad debe ser un número').int().positive('La especialidad debe ser un id válido'),
});

export const crearEspecialidadSchema = z.object({
    body: z.object({
        nombre: z.string().min(1, 'El nombre es obligatorio').max(100),
        descripcion: z.string().optional(),
    }),
});

export const editarEspecialidadSchema = z.object({
    params: especialidadIdParam,
    body: z.object({
        nombre: z.string().min(1, 'El nombre es obligatorio').max(100),
        // null borra la descripcion
        descripcion: z.string().nullable(),
    }),
});

export type CrearEspecialidadDto = z.infer<typeof crearEspecialidadSchema>['body'];
export type EditarEspecialidadDto = z.infer<typeof editarEspecialidadSchema>['body'];

import { z } from 'zod';

// el sub del proveedor viaja en la URL. no es un UUID (en Auth0 tiene la forma auth0|abc123),
// asi que solo se pide que no venga vacio y que no sea desproporcionado
export const obtenerIdentidadSchema = z.object({
    params: z.object({
        sub: z.string().min(1, 'Falta la identidad').max(100),
    }),
});

export const unirIdentidadSchema = z.object({
    params: obtenerIdentidadSchema.shape.params,
    body: z.object({
        email: z.email('El correo no es válido'),
    }),
});

import { z } from 'zod';
import { booleanoQuery, paginacionQuery } from '../../core/utils/query.ts';
//esquema de validacion, definimos como debe verse lo que llega al crear un cliente
//rechazamos lo que no cumpla, es simplemente para que no toque la bd

//se empieza siempre definiendo el objeto con sus campos
//estamos hablando de un post, en nuestra logica de negocio separamos la info de un usuario que es el que tiene cualquiera ya sea empleado, etc.
//y la info de un cliente que esto es mas especifico a la subclase

export const crearClienteSchema = z.object({
    body: z.object({
        usuario: z.object({
            email: z.email('Email inválido'),
            nombre_completo: z.string().min(1, 'El nombre es obligatorio').max(150),
            telefono: z.string().max(50).optional(),
        }),
        cliente: z.object({
            razon_social: z.string().min(1, 'La razón social es obligatoria').max(150),
            direccion: z.string().max(255).optional(),
            contacto_adicional: z.string().max(150).optional(),
            info_comercial: z.string().optional(),
        }),
    }),
});

// lo anterior definimos como debe ser lo que recibimos, pero esta info esta en el body de la peticion.
//lo sacamos del esqumema.
export type CrearClienteDto = z.infer<typeof crearClienteSchema>['body'];

// el id del cliente viaja en la URL: si no es un UUID se corta con 400 antes de tocar la base
const clienteIdParam = z.object({
    cliente_id: z.uuid('El id del cliente debe ser un UUID'),
});

export const listarClientesSchema = z.object({
    query: z.object({
        ...paginacionQuery,
        // busca en razon social, nombre o email
        search: z.string().min(1).max(150).optional(),
        activo: booleanoQuery.optional(),
    }),
});

export const obtenerClienteSchema = z.object({
    params: clienteIdParam,
});

export const editarClienteSchema = z.object({
    params: clienteIdParam,
    body: z.object({
        razon_social: z.string().min(1, 'La razón social es obligatoria').max(150),
        // null borra el dato
        direccion: z.string().max(255).nullable(),
        contacto_adicional: z.string().max(150).nullable(),
        info_comercial: z.string().nullable(),
    }),
});

export type ListarClientesQuery = z.infer<typeof listarClientesSchema>['query'];
export type EditarClienteDto = z.infer<typeof editarClienteSchema>['body'];

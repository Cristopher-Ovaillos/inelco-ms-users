import { z } from 'zod';

// en la URL un booleano llega como el texto 'true' o 'false'. z.coerce.boolean() daria true
// para cualquier texto no vacio (incluido 'false'), por eso se aceptan solo esos dos textos
export const booleanoQuery = z
    .enum(['true', 'false'], 'Debe ser true o false')
    .transform((texto) => texto === 'true');

// page empieza en 0 y limit llega hasta 100.
// se reparte con ...paginacionQuery dentro del z.object de cada listado
export const paginacionQuery = {
    page: z.coerce.number().int().min(0).default(0),
    limit: z.coerce.number().int().min(1).max(100).default(20),
};

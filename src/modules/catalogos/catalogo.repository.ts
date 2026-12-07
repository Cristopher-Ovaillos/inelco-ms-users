import { db } from "../../config/database.ts";


export interface PermisosRow{
    id: number;
    codigo: string;
    descripcion:string|null;
}

export interface EspecialidadRow{
    id:number;
    nombre:string;
    descripcion:string|null;
}

export const listarPermisos= () =>{
    return db.any<PermisosRow>(
        'SELECT id, codigo, descripcion FROM permisos ORDER BY codigo'
    );
}

export const listarEspecialidades = () =>{
    return db.any<EspecialidadRow>(
        'SELECT id, nombre,descripcion FROM especialidades ORDER BY nombre'
    )
}

export const crearEspecialidad = (nombre: string, descripcion: string | null) => {
    return db.one<EspecialidadRow>(
        'INSERT INTO especialidades (nombre, descripcion) VALUES ($1, $2) RETURNING id, nombre, descripcion',
        [nombre, descripcion]
    );
};

// oneOrNone: devuelve la fila actualizada o null si ese id no existe
export const actualizarEspecialidad = (id: number, nombre: string, descripcion: string | null) => {
    return db.oneOrNone<EspecialidadRow>(
        'UPDATE especialidades SET nombre = $2, descripcion = $3 WHERE id = $1 RETURNING id, nombre, descripcion',
        [id, nombre, descripcion]
    );
};

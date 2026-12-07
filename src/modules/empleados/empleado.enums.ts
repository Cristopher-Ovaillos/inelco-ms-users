// mismos valores que el enum tipo_estado_empleo de la base. los usan el schema de empleados
// (para validar) y GET /estados-empleo (para listarlos), asi quedan en un solo lugar
export const ESTADOS_EMPLEO = ['activo', 'licencia', 'baja'] as const;

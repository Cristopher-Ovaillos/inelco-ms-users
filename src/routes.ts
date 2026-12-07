import {Router} from 'express';
import pingRoutes from './modules/ping/ping.routes.ts';
import clienteRoutes from './modules/clientes/cliente.routes.ts';
import empleadoRoutes from './modules/empleados/empleado.routes.ts';
import usuarioRoutes from './modules/usuarios/usuario.routes.ts';
import permisoRoutes from './modules/catalogos/permiso.routes.ts';
import especialidadRoutes from './modules/catalogos/especialidad.routes.ts';
import estadoEmpleoRoutes from './modules/catalogos/estadoEmpleo.routes.ts';

const router = Router();

// registrar los modulos aca, swagger documenta lo que se monte en este archivo
router.use('/ping', pingRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/clientes', clienteRoutes);
router.use('/empleados', empleadoRoutes); // queda en /api/empleados porque API_PREFIX es /api
router.use('/permisos', permisoRoutes);
router.use('/especialidades', especialidadRoutes);
router.use('/estados-empleo', estadoEmpleoRoutes);

export default router;

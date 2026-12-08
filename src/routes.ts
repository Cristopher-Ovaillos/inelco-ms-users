import {Router} from 'express';
import { leerIdentidad } from './core/middlewares/identidad.ts';
import pingRoutes from './modules/ping/ping.routes.ts';
import clienteRoutes from './modules/clientes/cliente.routes.ts';
import empleadoRoutes from './modules/empleados/empleado.routes.ts';
import usuarioRoutes from './modules/usuarios/usuario.routes.ts';
import permisoRoutes from './modules/catalogos/permiso.routes.ts';
import especialidadRoutes from './modules/catalogos/especialidad.routes.ts';
import estadoEmpleoRoutes from './modules/catalogos/estadoEmpleo.routes.ts';
import identidadRoutes from './modules/identidad/identidad.routes.ts';

const router = Router();

// deja la identidad de quien pide en req.identidad para los guardias y los services
router.use(leerIdentidad);

// registrar los modulos aca, swagger documenta lo que se monte en este archivo
router.use('/ping', pingRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/clientes', clienteRoutes);
router.use('/empleados', empleadoRoutes); // queda en /api/empleados porque API_PREFIX es /api
router.use('/permisos', permisoRoutes);
router.use('/especialidades', especialidadRoutes);
router.use('/estados-empleo', estadoEmpleoRoutes);
router.use('/internal/identidad', identidadRoutes); // solo la usa el gateway, no esta en su lista de rutas

export default router;

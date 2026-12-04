// Importamos Express para crear las rutas
import express from 'express';

// Importamos las funciones del controlador de pagos
import {
    registrarPago,
    obtenerMisMovimientos,
    subirComprobante
} from '../controllers/pagoController.js';

// Token obligatorio; validar/marcar pagado solo administrador
import { verificarToken, verificarAdmin } from '../middleware/authMiddleware.js';

// Importamos multer/cloudinary para subir imágenes
import { upload } from '../config/cloudinary.js';

// Creamos el router
const router = express.Router();

// Movimientos del usuario autenticado
router.get('/movimientos',
    verificarToken,
    obtenerMisMovimientos
);

// Subir comprobante Nequi (usuario autenticado). No marca la cuota como pagada.
router.post('/comprobante',
    verificarToken,
    upload.single('comprobante'),
    subirComprobante
);

// Registrar / validar pago: SOLO administrador.
// El usuario no puede marcar su propia cuota como pagada.
router.post('/',
    verificarToken,
    verificarAdmin,
    registrarPago
);

export default router;

import {
    buscarCuotaPorId,
    buscarPrestamoPorId,
    crearPago,
    actualizarEstadoCuota,
    crearMovimiento,
    obtenerMovimientosPorUsuario
} from '../models/pagoModel.js';

export const obtenerMisMovimientos = async (req, res) => {
    const { data, error } = await obtenerMovimientosPorUsuario(
        req.usuario.id_usuario
    );

    if (error) {
        return res.status(500).json({
            mensaje: 'Error al consultar los movimientos',
            error: error.message
        });
    }
    return res.status(200).json({ movimientos: data });
};

/**
 * Registrar/validar un pago y marcar la cuota como pagada.
 * IMPORTANTE: esta función solo debe exponerse con verificarAdmin.
 * El usuario normal sube comprobante y espera; el admin confirma aquí.
 */
export const registrarPago = async (req, res) => {
    // Doble chequeo de rol (la ruta ya trae verificarAdmin)
    if (!req.usuario || req.usuario.rol !== 'admin') {
        return res.status(403).json({
            mensaje: 'Solo el administrador puede validar y marcar un pago como pagado'
        });
    }

    const { id_prestamos, id_cuota, monto, metodo_pago } = req.body;

    if (!id_prestamos || !id_cuota || !monto || !metodo_pago) {
        return res.status(400).json({
            mensaje: 'El prestamo, la cuota, el monto y el metodo de pago son obligatorios'
        });
    }

    const { data: cuota, error: errorCuota } = await buscarCuotaPorId(id_cuota);

    if (errorCuota || !cuota) {
        return res.status(404).json({
            mensaje: 'No se encontro la cuota',
            error: errorCuota?.message
        });
    }

    if (cuota.id_prestamo != id_prestamos) {
        return res.status(400).json({
            mensaje: 'La cuota no pertenece a este prestamo'
        });
    }

    // Si ya está pagada, no duplicar
    if (String(cuota.estado || '').toLowerCase() === 'pagada') {
        return res.status(400).json({
            mensaje: 'Esta cuota ya esta marcada como pagada'
        });
    }

    const { data: prestamo, error: errorPrestamo } =
        await buscarPrestamoPorId(id_prestamos);

    if (errorPrestamo || !prestamo) {
        return res.status(404).json({
            mensaje: 'No se encontro el prestamo',
            error: errorPrestamo?.message
        });
    }

    const { data: pago, error } = await crearPago({
        id_prestamos: id_prestamos,
        id_cuota: id_cuota,
        numero_coutas: cuota.numero_cuota,
        monto: monto,
        fecha_pago: new Date().toISOString().split('T')[0],
        estado: 'pagado',
        metodo_pago: metodo_pago
        // Nota: si más adelante hay columna id_admin / audit, guardar req.usuario.id_usuario
    });

    if (error) {
        return res.status(500).json({
            mensaje: 'Error al registrar el pago',
            error: error.message
        });
    }

    const { error: errorActualizacion } = await actualizarEstadoCuota(id_cuota);

    if (errorActualizacion) {
        return res.status(500).json({
            mensaje: 'El pago se registro, pero no se pudo actualizar la cuota',
            error: errorActualizacion.message
        });
    }

    const { error: errorMovimiento } = await crearMovimiento({
        id_usuario: prestamo.id_usuario,
        id_prestamo: id_prestamos,
        tipo: 'pago',
        description: `Pago de cuota validado por administrador (id ${req.usuario.id_usuario})`,
        monto: monto
    });

    if (errorMovimiento) {
        return res.status(500).json({
            mensaje: 'El pago y la cuota se actualizaron, pero no se pudo crear el movimiento',
            error: errorMovimiento.message
        });
    }

    res.status(201).json({
        mensaje: 'Pago validado y cuota marcada como pagada',
        pago: pago,
        validado_por: req.usuario.id_usuario
    });
};

// Subir comprobante de pago Nequi (imagen a Cloudinary vía multer)
// No cambia el estado de la cuota; el admin valida después.
export const subirComprobante = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                mensaje: 'Debes enviar la imagen del comprobante'
            });
        }

        const url = req.file.path || req.file.secure_url || req.file.url || null;

        if (!url) {
            return res.status(500).json({
                mensaje: 'No se pudo obtener la URL del comprobante'
            });
        }

        return res.status(201).json({
            mensaje: 'Comprobante subido correctamente. Queda pendiente de validacion del administrador.',
            url
        });
    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al subir el comprobante',
            error: error.message
        });
    }
};

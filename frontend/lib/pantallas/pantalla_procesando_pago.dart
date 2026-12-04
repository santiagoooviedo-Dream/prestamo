import 'package:flutter/material.dart';

import '../nucleo/api_service.dart';
import '../nucleo/colores_app.dart';
import '../widgets/comunes/aviso_seguridad.dart';
import 'pantalla_pago_exitoso.dart';

/// Pantalla de procesamiento de pago.
///
/// La marca definitiva de la cuota como pagada solo la puede hacer el
/// administrador (POST /pagos con rol admin). Si un usuario llega aquí,
/// el backend responderá 403 y se muestra el error.
class PantallaProcesandoPago extends StatefulWidget {
  final int? idPrestamo;
  final int? idCuota;
  final num? monto;
  final String metodoPago;

  const PantallaProcesandoPago({
    super.key,
    this.idPrestamo,
    this.idCuota,
    this.monto,
    this.metodoPago = 'nequi',
  });

  @override
  State<PantallaProcesandoPago> createState() => _PantallaProcesandoPagoState();
}

class _PantallaProcesandoPagoState extends State<PantallaProcesandoPago> {
  String? _error;

  @override
  void initState() {
    super.initState();
    _procesar();
  }

  Future<void> _procesar() async {
    final idP = widget.idPrestamo;
    final idC = widget.idCuota;
    final monto = widget.monto;

    if (idP == null || idC == null || monto == null) {
      setState(() {
        _error =
            'Faltan datos del préstamo o la cuota. Vuelve e inténtalo de nuevo.';
      });
      return;
    }

    try {
      // Solo el administrador puede completar este registro en el backend.
      await ApiService.registrarPago(
        idPrestamo: idP,
        idCuota: idC,
        monto: monto,
        metodoPago: widget.metodoPago.toLowerCase().contains('nequi')
            ? 'nequi'
            : widget.metodoPago.toLowerCase().contains('efectivo')
                ? 'efectivo'
                : widget.metodoPago,
      );
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => PantallaPagoExitoso(
            monto: monto,
            metodoPago: widget.metodoPago,
            fechaPago: DateTime.now(),
          ),
        ),
      );
    } on ApiException catch (e) {
      if (mounted) {
        final msg = e.mensaje;
        final esPermiso = msg.toLowerCase().contains('administrador') ||
            msg.toLowerCase().contains('permiso');
        setState(() {
          _error = esPermiso
              ? 'El pago debe ser validado por un administrador. '
                  'Si ya subiste el comprobante, espera la confirmación en el chat de soporte.'
              : msg;
        });
      }
    } catch (_) {
      if (mounted) {
        setState(() =>
            _error = 'No se pudo registrar el pago. Intenta de nuevo.');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top;
    final bottom = MediaQuery.paddingOf(context).bottom;

    return Scaffold(
      backgroundColor: Colors.transparent,
      body: Padding(
        padding: EdgeInsets.fromLTRB(24, top + 6, 24, 24 + bottom),
        child: Column(
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'PAGOS / VALIDACIÓN',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: ColoresApp.textoPrincipal.withValues(alpha: 0.7),
                  ),
                ),
              ],
            ),
            const Spacer(),
            if (_error == null) ...[
              const CircularProgressIndicator(),
              const SizedBox(height: 16),
              Text(
                'Procesando validación del pago…',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 15,
                  color: ColoresApp.textoPrincipal,
                ),
              ),
            ] else ...[
              Icon(Icons.info_outline, size: 48, color: ColoresApp.primario),
              const SizedBox(height: 16),
              Text(
                _error!,
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 15,
                  color: ColoresApp.textoPrincipal,
                ),
              ),
              const SizedBox(height: 20),
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Volver'),
              ),
            ],
            const Spacer(),
            const AvisoSeguridad(
              texto:
                  'La validación final del pago la realiza el administrador.',
            ),
          ],
        ),
      ),
    );
  }
}

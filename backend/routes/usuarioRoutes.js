//importamos express para crear las rutas
import express from 'express';
//importamos la funcion registrarUsuario del controller usuarioController
import { registrarUsuario, loginUsuario, cambiarContraseñaUsuario, cambiarCorreoUsuario, verificarCambioCorreoUsuario, solicitarCodigoRecuperacion, verificarCodigoRecuperacion, recuperarContrasena, cambiarFotoUsuario, solicitarRegistro, verificarRegistro, reenviarCodigoRegistro, obtenerPerfilUsuario, eliminarCuentaUsuario, listarUsuariosAdmin } from '../controllers/usuarioController.js';
//importamos la funcion verificarToken del middleware authMiddleware
import { verificarToken, verificarAdmin } from '../middleware/authMiddleware.js';
//importamos la funcion upload del config cloudinary
import { upload } from '../config/cloudinary.js';
//creamos un router para las rutas de usuario
const router = express.Router();

//ruta para registrar un nuevo usuario
router.post('/registrar', registrarUsuario

//http://localhost:3000/usuarios/registrar  POST

//"nombre": ""
//"apellido": ""
//"correo": ""
//"telefono": ""
//"cedula": ""
//"contrasena" : ""

//se crea un nuevo usuario 
);

router.post('/registrar/verificar', solicitarRegistro

//http://localhost:3000/usuarios/registrar/verificar  POST   
//"correo": ""
//se envia un codigo de verificacion al correo del usuario para verificar que el correo es valido
);


//ruta para iniciar sesion
router.post('/login', loginUsuario

//http://localhost:3000/usuarios/login  POST

//"correo":""
//"contrasena":""

//se inicia sesion y se devuelve un token tambien admin
);

//ruta para solicitar un cambio de correo y enviar el código al correo actual
router.post('/correo/solicitar-cambio',
    verificarToken,
    cambiarCorreoUsuario

//http://localhost:3000/usuarios/correo/solicitar-cambio         POST

//"nuevoCorreo":""
//"contrasena":""

//el correo solo se actualiza después de verificar el código

)
router.post('/correo/verificar',
    verificarToken,
    verificarCambioCorreoUsuario
);
//ruta para cambiar contraseña 
router.put('/contrasena',
    verificarToken,
    cambiarContraseñaUsuario

//http://localhost:3000/usuarios/contrasena     PUT
//"contrasenaActual": ""
//"contrasenaNueva": ""

//ruta para cambiar la contraseña del usuario
)

//ruta para solicitar codigo de recuperacion
router.post('/codigo',
    solicitarCodigoRecuperacion

//http://localhost:3000/usuarios/codigo POST

//"correo": ""
//ruta para solicitar un codigo de recuperacion de contraseña
);


//ruta para verificar codigo
router.post('/verificar',
    verificarCodigoRecuperacion
//http://localhost:3000/usuarios/verificar POST

//"correo" : "",
//"codigo": ""
//ruta para verificar el codigo de recuperacion
);

//ruta para cambiar contraseña mediante recuperacion
router.put('/recuperar',
    recuperarContrasena
//http://localhost:3000/usuarios/recuperar PUT
//"correo": "",
//"codigo": "",
//"contrasenaNueva": ""

//ruta para cambiar la contraseña del usuario mediante el codigo de recuperacion
);

router.put('/foto',
    verificarToken,
    upload.single('foto'),
    cambiarFotoUsuario
//http://localhost:3000/usuarios/foto PUT
//seleccionar en el body -> form-data
//"foto": archivo de imagen

);

// Ruta para verificar el codigo y completar el registro
router.post('/registrar/verificar-codigo',
    verificarRegistro


// http://localhost:3000/usuarios/registrar/verificar-codigo     POST
// "correo": "",
// "codigo": ""

);

router.post('/registrar/reenviar-codigo',
    reenviarCodigoRegistro
);
//ruta protegida que requiere un token valido para acceder
// Listado general queda en index.js GET /usuarios (version que ya funcionaba en exposicion)
// router.get('/', verificarToken, verificarAdmin, listarUsuariosAdmin);

router.get('/perfil', verificarToken, obtenerPerfilUsuario);

// Eliminar cuenta del usuario autenticado
router.delete('/cuenta', verificarToken, eliminarCuentaUsuario);
// Alias: el frontend antiguo llamaba DELETE /usuarios/perfil
router.delete('/perfil', verificarToken, eliminarCuentaUsuario);


//exportamos el router para usarlo en index.js
export default router;
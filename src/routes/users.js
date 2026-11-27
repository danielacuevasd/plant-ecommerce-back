import express from 'express'
import { listar, obtener, crear, actualizar, eliminar } from '../controllers/usersController.js'
import { verificarToken, requerirRol } from '../middleware/auth.js'

const router = express.Router()

// Todas las rutas de usuarios son solo para administradores
router.use(verificarToken, requerirRol('Administrador'))

router.get('/', (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Lista los usuarios'
  // #swagger.description = 'Solo para administradores. Nunca incluye las contraseñas.'
  // #swagger.security = [{ "bearerAuth": [] }]
  // #swagger.responses[401] = { description: 'Token ausente, inválido o expirado' }
  // #swagger.responses[403] = { description: 'El usuario no es administrador' }
  return listar(req, res)
})

router.get('/:id', (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Obtiene un usuario por id'
  // #swagger.description = 'Solo para administradores.'
  // #swagger.security = [{ "bearerAuth": [] }]
  // #swagger.responses[401] = { description: 'Token ausente, inválido o expirado' }
  // #swagger.responses[403] = { description: 'El usuario no es administrador' }
  // #swagger.responses[404] = { description: 'Usuario no encontrado' }
  return obtener(req, res)
})

router.post('/', (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Crea un usuario'
  // #swagger.description = 'Solo para administradores. A diferencia del registro público, aquí se elige el tipo de usuario.'
  // #swagger.security = [{ "bearerAuth": [] }]
  // #swagger.parameters['body'] = { in: 'body', description: 'Datos del usuario', required: true, schema: { $run: '191102207', $nombre: 'Ana', $apellidos: 'Pérez Soto', $correo: 'ana.perez@gmail.com', $contrasena: 'abcd', $tipo: 'Vendedor', fechaNacimiento: '1998-05-20', $region: 'Región de Valparaíso', $comuna: 'Quilpué', $direccion: 'Calle 1 #123' } }
  // #swagger.responses[201] = { description: 'Usuario creado' }
  // #swagger.responses[400] = { description: 'Datos inválidos' }
  // #swagger.responses[401] = { description: 'Token ausente, inválido o expirado' }
  // #swagger.responses[403] = { description: 'El usuario no es administrador' }
  // #swagger.responses[409] = { description: 'El correo o el RUN ya están registrados' }
  return crear(req, res)
})

router.put('/:id', (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Actualiza un usuario'
  // #swagger.description = 'Solo para administradores. Si no se envía la contraseña, se conserva la actual. No se puede cambiar el tipo de la propia cuenta.'
  // #swagger.security = [{ "bearerAuth": [] }]
  // #swagger.parameters['body'] = { in: 'body', description: 'Datos del usuario', required: true, schema: { $run: '191102207', $nombre: 'Ana', $apellidos: 'Pérez Soto', $correo: 'ana.perez@gmail.com', $contrasena: 'abcd', $tipo: 'Vendedor', fechaNacimiento: '1998-05-20', $region: 'Región de Valparaíso', $comuna: 'Quilpué', $direccion: 'Calle 1 #123' } }
  // #swagger.responses[400] = { description: 'Datos inválidos' }
  // #swagger.responses[401] = { description: 'Token ausente, inválido o expirado' }
  // #swagger.responses[403] = { description: 'El usuario no es administrador' }
  // #swagger.responses[404] = { description: 'Usuario no encontrado' }
  // #swagger.responses[409] = { description: 'El correo o el RUN ya están registrados' }
  return actualizar(req, res)
})

router.delete('/:id', (req, res) => {
  // #swagger.tags = ['Usuarios']
  // #swagger.summary = 'Elimina un usuario'
  // #swagger.description = 'Solo para administradores. No se puede eliminar la propia cuenta.'
  // #swagger.security = [{ "bearerAuth": [] }]
  // #swagger.responses[400] = { description: 'Intento de eliminar la propia cuenta' }
  // #swagger.responses[401] = { description: 'Token ausente, inválido o expirado' }
  // #swagger.responses[403] = { description: 'El usuario no es administrador' }
  // #swagger.responses[404] = { description: 'Usuario no encontrado' }
  return eliminar(req, res)
})

export default router
import bcrypt from 'bcryptjs'
import { pool } from '../db/pool.js'
import { validarRegistro } from './authController.js'

const TIPOS = ['Administrador', 'Vendedor', 'Cliente']

// Columnas que se devuelven (nunca password_hash). La fecha sale como texto AAAA-MM-DD.
const COLUMNAS = `id, run, nombre, apellidos, correo, tipo, region, comuna, direccion,
  to_char(fecha_nacimiento, 'YYYY-MM-DD') AS fecha_nacimiento`

// Convierte una fila de la base al formato que usa el front (camelCase)
function aUsuarioCompleto(fila) {
  return {
    id: Number(fila.id),
    run: fila.run,
    nombre: fila.nombre,
    apellidos: fila.apellidos,
    correo: fila.correo,
    tipo: fila.tipo,
    fechaNacimiento: fila.fecha_nacimiento ?? '',
    region: fila.region,
    comuna: fila.comuna,
    direccion: fila.direccion,
  }
}

// Devuelve el id como numero, o null si no es valido
function leerId(valor) {
  const id = Number(valor)
  return Number.isInteger(id) && id > 0 ? id : null
}

// Reutiliza las reglas del registro y agrega el tipo de usuario.
// Al editar, la contraseña es opcional: si no se envia se conserva la actual.
function validar(datos, { contrasenaObligatoria }) {
  const sinContrasena = datos.contrasena === undefined || datos.contrasena === ''
  const datosParaValidar =
    !contrasenaObligatoria && sinContrasena ? { ...datos, contrasena: '0000' } : datos

  const errores = validarRegistro(datosParaValidar)
  if (!TIPOS.includes(datos.tipo)) {
    errores.push(`El tipo debe ser uno de: ${TIPOS.join(', ')}`)
  }
  return errores
}

function responderDuplicado(err, res) {
  const campo = String(err.constraint).includes('correo') ? 'correo' : 'RUN'
  return res.status(409).json({ mensaje: `El ${campo} ya está registrado` })
}

export async function listar(req, res) {
  const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM users ORDER BY id`)
  res.json(rows.map(aUsuarioCompleto))
}

export async function obtener(req, res) {
  const id = leerId(req.params.id)
  if (!id) return res.status(400).json({ mensaje: 'El id debe ser un número entero positivo' })

  const { rows } = await pool.query(`SELECT ${COLUMNAS} FROM users WHERE id = $1`, [id])
  if (!rows.length) return res.status(404).json({ mensaje: 'Usuario no encontrado' })
  res.json(aUsuarioCompleto(rows[0]))
}

export async function crear(req, res) {
  const datos = req.body ?? {}
  const errores = validar(datos, { contrasenaObligatoria: true })
  if (errores.length) return res.status(400).json({ mensaje: 'Datos inválidos', errores })

  const hash = await bcrypt.hash(datos.contrasena, 10)

  try {
    const { rows } = await pool.query(
      `INSERT INTO users
         (run, nombre, apellidos, correo, password_hash, tipo, fecha_nacimiento, region, comuna, direccion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING ${COLUMNAS}`,
      [
        datos.run.toUpperCase(), datos.nombre.trim(), datos.apellidos.trim(), datos.correo.trim(),
        hash, datos.tipo, datos.fechaNacimiento || null,
        datos.region.trim(), datos.comuna.trim(), datos.direccion.trim(),
      ]
    )
    res.status(201).json(aUsuarioCompleto(rows[0]))
  } catch (err) {
    if (err.code === '23505') return responderDuplicado(err, res)
    throw err
  }
}

export async function actualizar(req, res) {
  const id = leerId(req.params.id)
  if (!id) return res.status(400).json({ mensaje: 'El id debe ser un número entero positivo' })

  const datos = req.body ?? {}
  const errores = validar(datos, { contrasenaObligatoria: false })
  if (errores.length) return res.status(400).json({ mensaje: 'Datos inválidos', errores })

  // Evita que un administrador se quite a si mismo el acceso al panel
  if (id === req.usuario.id && datos.tipo !== req.usuario.tipo) {
    return res.status(400).json({ mensaje: 'No puedes cambiar tu propio tipo de usuario' })
  }

  const hash = datos.contrasena ? await bcrypt.hash(datos.contrasena, 10) : null

  try {
    const { rows } = await pool.query(
      `UPDATE users SET
         run = $1, nombre = $2, apellidos = $3, correo = $4, tipo = $5,
         fecha_nacimiento = $6, region = $7, comuna = $8, direccion = $9,
         password_hash = COALESCE($10, password_hash)
       WHERE id = $11
       RETURNING ${COLUMNAS}`,
      [
        datos.run.toUpperCase(), datos.nombre.trim(), datos.apellidos.trim(), datos.correo.trim(),
        datos.tipo, datos.fechaNacimiento || null,
        datos.region.trim(), datos.comuna.trim(), datos.direccion.trim(), hash, id,
      ]
    )
    if (!rows.length) return res.status(404).json({ mensaje: 'Usuario no encontrado' })
    res.json(aUsuarioCompleto(rows[0]))
  } catch (err) {
    if (err.code === '23505') return responderDuplicado(err, res)
    throw err
  }
}

export async function eliminar(req, res) {
  const id = leerId(req.params.id)
  if (!id) return res.status(400).json({ mensaje: 'El id debe ser un número entero positivo' })

  if (id === req.usuario.id) {
    return res.status(400).json({ mensaje: 'No puedes eliminar tu propia cuenta' })
  }

  const { rows } = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id])
  if (!rows.length) return res.status(404).json({ mensaje: 'Usuario no encontrado' })
  res.json({ mensaje: 'Usuario eliminado' })
}
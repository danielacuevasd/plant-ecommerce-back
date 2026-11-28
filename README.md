# Florae - API REST (plant-ecommerce-back)

Backend de la tienda Florae (Desarrollo Fullstack II, DSY1104, EP3). Guarda productos, usuarios y mensajes de contacto en PostgreSQL, y los expone mediante una API REST con autenticación JWT y control por roles.

| Recurso | Enlace |
|---|---|
| API publicada (Render) | https://plant-ecommerce-back.onrender.com/ |
| Documentación Swagger | https://plant-ecommerce-back.onrender.com/api-docs |
| Estado de la API | https://plant-ecommerce-back.onrender.com/health |
| Front en React (repositorio) | https://github.com/danielacuevasd/plant-ecommerce-r |
| Front publicado (Vercel) | https://plant-ecommerce-r.vercel.app/ |

> La API corre en el plan gratuito de Render, que se duerme tras unos minutos sin uso. La primera petición puede tardar entre 30 y 60 segundos en responder.

## Tecnologías

| Categoría | Herramienta |
|---|---|
| Servidor | Node.js 20 o superior y Express 5 |
| Base de datos | PostgreSQL en Supabase, con el paquete `pg` |
| Autenticación | JWT (`jsonwebtoken`) y contraseñas cifradas con `bcryptjs` |
| Documentación | Swagger (`swagger-autogen` y `swagger-ui-express`) |
| Despliegue | Render |

## Ejecución local

1. Instalar dependencias: `npm install`
2. Crear un archivo `.env` a partir de `.env.example` con los valores reales.
3. Crear las tablas ejecutando `src/db/schema.sql` en la base de datos.
4. Cargar los datos iniciales: `npm run seed`
5. Iniciar la API: `npm run dev`

La API queda en `http://localhost:3000` y la documentación en `http://localhost:3000/api-docs`.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm start` | Inicia la API (producción) |
| `npm run dev` | Inicia la API con recarga automática; antes regenera la documentación Swagger |
| `npm run swagger` | Regenera `swagger-output.json` |
| `npm run seed` | Carga productos y usuarios de demostración (con contraseñas cifradas) |

### Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto de la API (3000 por defecto; Render lo define solo) |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL (en Supabase, la del Session pooler) |
| `CORS_ORIGIN` | Único origen permitido del front, sin `/` al final |
| `JWT_SECRET` | Clave con la que se firman los tokens. Debe ser larga y distinta en cada entorno |
| `JWT_EXPIRES_IN` | Duración del token (`2h` por defecto) |

Para generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Autenticación y roles

- `POST /api/v1/auth/login` valida las credenciales y devuelve un JWT firmado (HS256) que incluye el id, el correo y el tipo de usuario.
- Las rutas protegidas esperan el encabezado `Authorization: Bearer <token>`. En Swagger se ingresa con el botón **Authorize**.
- Sin token, o con un token inválido o vencido, la API responde **401**. Con un token válido pero sin el rol necesario, responde **403**.
- Las contraseñas se guardan cifradas con bcrypt y nunca se devuelven en las respuestas.
- El registro público siempre crea usuarios de tipo **Cliente**. Solo un administrador puede crear usuarios con otro rol.

| Rol | Permisos |
|---|---|
| Administrador | Todo: CRUD de productos y de usuarios, y lectura de mensajes de contacto |
| Vendedor | Consultar productos |
| Cliente | Consultar productos y enviar mensajes de contacto |

> Los usuarios de demostración se crean con `npm run seed` (ver `src/db/seed.js`). En un entorno publicado hay que cambiar sus contraseñas. Las credenciales de evaluación se entregan junto al informe, no en este repositorio.

## Estado de la EP3

| Requisito | Estado |
|---|---|
| CRUD de productos | Listo |
| CRUD de usuarios (solo administrador) | Listo |
| Flujo de contacto (envío público y bandeja del administrador) | Listo |
| Registro e inicio de sesión | Listo |
| Protección de rutas con JWT y roles | Listo |
| Documentación Swagger | Listo (`/api-docs`) |
| Versionado de rutas | Listo (`/api/v1`) |
| Integración con el front | Listo |
| Despliegue de la API | Listo (Render) |

## Endpoints (prefijo `/api/v1`)

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/register` | Público | Registra un cliente y devuelve el JWT |
| POST | `/auth/login` | Público | Inicia sesión y devuelve el JWT |
| GET | `/auth/me` | Autenticado | Datos del usuario del token |
| GET | `/products` | Público | Lista productos (filtro opcional `?categoria=`) |
| GET | `/products/:id` | Público | Detalle de un producto |
| POST, PUT, DELETE | `/products`, `/products/:id` | Administrador | Crea, actualiza y elimina productos |
| POST | `/contact` | Público | Envía un mensaje de contacto |
| GET | `/contact`, `/contact/:id` | Administrador | Lee los mensajes recibidos |
| GET, POST, PUT, DELETE | `/users`, `/users/:id` | Administrador | CRUD de usuarios |

Fuera del versionado: `GET /health` (estado de la API y de la base de datos) y `GET /api-docs` (Swagger).

## Estructura del proyecto

```
src/
├── server.js        Arranque del servidor
├── app.js           Configuración de Express, CORS, rutas versionadas y Swagger
├── routes/          Definición de rutas y su documentación Swagger
├── controllers/     Lógica de negocio de cada recurso
├── middleware/      Verificación del JWT y control de roles
├── db/              Conexión (pool.js), esquema (schema.sql) y datos iniciales (seed.js)
└── utils/           Validaciones compartidas
swagger.js           Generador de la documentación
swagger-output.json  Documentación generada (versionada)
```

## Pruebas de la API

Todos los endpoints se pueden probar desde Swagger (`/api-docs`), usando **Authorize** para los que piden token, y con la colección de Postman que se entrega junto al informe.

## Despliegue en Render

| Campo | Valor |
|---|---|
| Rama | `main` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

Las variables de entorno (`DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` y `CORS_ORIGIN`) se definen en el panel de Render. La base de datos es la misma de Supabase que se usa en local, así que no hace falta volver a cargar datos.

## Flujo de trabajo con Git

- `main`: versión estable, la que se despliega.
- `develop`: integración del trabajo en curso.
- `feature/*` y `fix/*`: una rama por funcionalidad o corrección, integradas a `develop`.
- Mensajes de commit con prefijos: `feat`, `fix`, `refactor`, `test`, `chore` y `docs`.
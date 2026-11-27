# Florae - API REST (plant-ecommerce-back)

Backend de la tienda Florae (Desarrollo Fullstack II, DSY1104, EP3). Front en React: https://github.com/danielacuevasd/plant-ecommerce-r

## Tecnologías

- Node.js + Express
- PostgreSQL (Supabase)
- Swagger (swagger-autogen + swagger-ui-express)
- JWT y roles (en desarrollo)

## Ejecución local

1. Instalar dependencias: `npm install`
2. Crear un archivo `.env` a partir de `.env.example` con los valores reales.
3. Crear las tablas ejecutando `src/db/schema.sql` en la base de datos.
4. Cargar los datos iniciales: `npm run seed`
5. Iniciar la API: `npm run dev`

La API queda en `http://localhost:3000` y la documentación en `http://localhost:3000/api-docs`.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto de la API (3000 por defecto) |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL |
| `CORS_ORIGIN` | Origen permitido del front |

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
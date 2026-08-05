# Proyecto 1 - Backend

API REST desarrollada con Express.js y MongoDB (Atlas), como proyecto académico del Master FullStack. Implementa autenticación con JWT, autorización basada en roles, subida de imágenes con Cloudinary, y un sistema de favoritos entre usuarios y productos.

## Tecnologías utilizadas

- **Node.js** + **Express.js** — servidor y enrutamiento
- **MongoDB Atlas** + **Mongoose** — base de datos y modelado
- **JWT (jsonwebtoken)** — autenticación
- **bcryptjs** — hasheo de contraseñas
- **Cloudinary** + **multer** + **multer-storage-cloudinary** — subida y borrado de imágenes
- **dotenv** — variables de entorno
- **nodemon** — recarga automática en desarrollo

## Estructura del proyecto

```
Proyecto 1 - Backend/
│
├── src/
│   ├── config/
│   │   ├── db.js              # Conexión a MongoDB Atlas
│   │   └── cloudinary.js      # Configuración del SDK de Cloudinary
│   ├── models/
│   │   ├── User.js            # Modelo de usuario (roles, favoritos, imagen)
│   │   └── Product.js         # Modelo de producto
│   ├── controllers/
│   │   ├── userController.js  # Lógica de registro, login, roles, favoritos
│   │   └── productController.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   └── productRoutes.js
│   ├── middlewares/
│   │   ├── auth.js            # Verifica el token JWT (protect)
│   │   ├── checkRole.js       # Verifica el rol del usuario (checkRole)
│   │   └── upload.js          # Middleware de subida a Cloudinary
│   ├── utils/
│   │   └── generateToken.js
│   └── seed/
│       └── seedProducts.js    # Semilla de productos de prueba
│
├── index.js                   # Punto de entrada de la app
├── .env                       # Variables de entorno (incluido para corrección)
├── .gitignore
├── package.json
└── README.md
```

## Instalación

1. Clonar el repositorio:

```bash
git clone https://github.com/SMQ56/Proyecto-1-Backend.git
cd Proyecto-1-Backend
```

2. Instalar dependencias:

```bash
npm install
```

3. Verificar que el archivo `.env` esté presente en la raíz del proyecto con las siguientes variables (incluido en el repositorio para facilitar la corrección):

```
MONGO_URI=<connection string de MongoDB Atlas>
PORT=3000
JWT_SECRET=<clave secreta para firmar los tokens>
CLOUDINARY_CLOUD_NAME=<cloud name de Cloudinary>
CLOUDINARY_API_KEY=<api key de Cloudinary>
CLOUDINARY_API_SECRET=<api secret de Cloudinary>
```

## Scripts disponibles

```bash
npm run dev     # levanta el servidor en modo desarrollo (nodemon)
npm start       # levanta el servidor en modo producción
npm run seed    # carga 5 productos de prueba en la colección Product
```

El servidor corre por defecto en `http://localhost:3000`.

## Modelos de datos

### User

| Campo            | Tipo                  | Descripción                                    |
|------------------|-----------------------|-------------------------------------------------|
| `username`       | String, único         | Nombre de usuario                                |
| `email`          | String, único         | Email de login                                   |
| `password`       | String                | Hasheada automáticamente con bcrypt antes de guardar |
| `role`           | String (`user`/`admin`) | Por defecto `"user"`                           |
| `image`          | String                | URL de la imagen de perfil en Cloudinary        |
| `imagePublicId`  | String                | ID interno de Cloudinary, usado para borrar la imagen |
| `favorites`      | Array de ObjectId → `Product` | Productos marcados como favoritos por el usuario |

### Product

| Campo         | Tipo   | Descripción           |
|---------------|--------|------------------------|
| `name`        | String | Nombre del producto    |
| `price`       | Number | Precio (mínimo 0)      |
| `description` | String | Descripción del producto |

## Sistema de roles y permisos

Existen dos roles: `user` (por defecto en todo registro nuevo) y `admin`.

**El primer administrador se crea manualmente**: hay que modificar directamente el documento de un usuario en MongoDB Atlas (Browse Collections → colección `users`) y cambiar su campo `role` de `"user"` a `"admin"`. A partir de ahí, ese admin puede ascender a otros usuarios desde la API.

| Acción                                  | user (propio) | user (ajeno) | admin |
|------------------------------------------|:---:|:---:|:---:|
| Cambiar el rol de un usuario             | ❌ | ❌ | ✅ |
| Eliminar su propia cuenta                | ✅ | — | ✅ |
| Eliminar la cuenta de otro usuario       | — | ❌ | ✅ |
| Crear / editar / borrar productos        | ❌ | ❌ | ✅ |
| Ver productos                            | ✅ | ✅ | ✅ |
| Gestionar sus propios favoritos          | ✅ | — | ✅ |

## Endpoints

Todas las rutas protegidas requieren el header:

```
Authorization: Bearer <token>
```

### Usuarios — `/api/users`

| Método | Ruta                      | Descripción                              | Acceso |
|--------|---------------------------|-------------------------------------------|--------|
| POST   | `/register`               | Registra un usuario nuevo (rol `user` siempre). Requiere `multipart/form-data` con campo `image` | Público |
| POST   | `/login`                  | Inicia sesión y devuelve un token JWT      | Público |
| PUT    | `/:id/role`                | Cambia el rol de un usuario (`{ "role": "admin" }`) | Solo admin |
| DELETE | `/:id`                     | Elimina una cuenta (propia, o cualquiera si es admin) | Autenticado |
| GET    | `/favorites`               | Lista los productos favoritos del usuario logueado | Autenticado |
| POST   | `/favorites/:productId`    | Agrega un producto a favoritos (sin duplicar) | Autenticado |
| DELETE | `/favorites/:productId`    | Quita un producto de favoritos             | Autenticado |

### Productos — `/api/products`

| Método | Ruta   | Descripción              | Acceso |
|--------|--------|---------------------------|--------|
| GET    | `/`    | Lista todos los productos | Público |
| GET    | `/:id` | Obtiene un producto por ID | Público |
| POST   | `/`    | Crea un producto           | Solo admin |
| PUT    | `/:id` | Actualiza un producto      | Solo admin |
| DELETE | `/:id` | Elimina un producto        | Solo admin |

## Subida y borrado de imágenes

Al registrar un usuario, la imagen enviada en el campo `image` se sube automáticamente a Cloudinary mediante un middleware de `multer` con `multer-storage-cloudinary`, dentro de la carpeta `mi-servidor/users`. Se guarda tanto la URL pública (`image`) como el `public_id` interno (`imagePublicId`).

Al eliminar una cuenta, se borra primero la imagen correspondiente en Cloudinary (usando `imagePublicId`) y luego el documento del usuario en la base de datos, evitando así dejar archivos huérfanos.

## Seeder

El script `src/seed/seedProducts.js` limpia la colección `Product` e inserta 5 productos de ejemplo. Se ejecuta con:

```bash
npm run seed
```

## Autor

Sufyan — Master FullStack 2026

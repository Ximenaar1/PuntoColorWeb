# Punto Color

Sistema web de gestión de pedidos para un pequeño negocio de productos personalizados (playeras, sudaderas, gorras y, a futuro, tazas, termos y más).

Proyecto de equipo de la materia **Ingeniería de Software** del Instituto Tecnológico de Colima.

## ¿Qué hace?

**Cliente**
- Se registra, inicia sesión y consulta su cuenta.
- Explora el catálogo con variantes (talla y color) y arma su carrito.
- Elige entrega (envío nacional o recoger en local) y genera un pedido con folio automático (`PC-000001`).
- Consulta el estado y el detalle de sus pedidos.
- Inicia la personalización de un producto por WhatsApp.

**Administrador**
- Gestiona productos, categorías, variantes e inventario.
- Gestiona usuarios.
- Consulta pedidos, registra pagos (transferencia o efectivo) y cambia el estado de cada pedido.

## Reglas de negocio

- Solo se ofrecen **envíos nacionales** y **recoger en local**.
- Los pagos se registran por **transferencia o efectivo**.
- El pedido sigue un solo camino: **Pendiente → En producción → Entregado**. No se puede saltar un paso ni regresar.
- El pedido solo pasa a producción, y luego a entregado, con el **pago completo (100 %)**.
- **Entregado** es un estado final.
- El **precio lo calcula el servidor** (precio base del producto más el precio adicional de la variante). Lo que mande el navegador se ignora.
- No se puede comprar un producto desactivado.
- El stock se descuenta al crear el pedido, dentro de una transacción (si algo falla, no se guarda nada).
- Un pedido con envío debe traer dirección de entrega.
- El pedido se bloquea mientras se registra un pago o se cambia su estado, para evitar pagos duplicados por doble clic.
- Las gorras y los hoodies solo llevan diseño al frente.
- La vista previa limita el diseño a la zona de impresión de cada prenda (pecho o espalda; en la gorra y el hoodie, el frente), igual que el área que se puede imprimir en el taller.
- Los pedidos como invitado son solo de playeras, máximo 2 piezas.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite, JavaScript (JSX) |
| Backend | Node.js + Express 5, `mysql2`, `bcryptjs`, `cors`, `dotenv` |
| Base de datos | MySQL 8.0 (`puntocolor`, utf8mb4) |

El backend corre en `http://localhost:3000/api` y el frontend en `http://localhost:5173`.

> La dirección del backend está escrita en `frontend/src/servicios/api.js`. Si cambias el puerto del backend, cámbiala también ahí.

## Estructura del repositorio

```
PuntoColorWeb/
├─ base-datos/
│  ├─ puntocolor.sql              Volcado completo de la base de datos
│  └─ migraciones/                Cambios al esquema para bases ya existentes
│     └─ 001_pedido_entrega.sql
├─ backend/
│  ├─ server.js                   Servidor y rutas principales
│  ├─ variantesRoutes.js          Variantes e inventario
│  ├─ pagosRoutes.js              Pagos
│  ├─ pedidosEstadoRoutes.js      Cambio de estado de los pedidos
│  ├─ db.js                       Conexión a MySQL
│  ├─ crearAdmin.js               Crea el usuario administrador
│  └─ .env.example                Plantilla de configuración (sin contraseñas)
└─ frontend/
   └─ src/
      ├─ App.jsx                  Navegación de la aplicación
      ├─ servicios/api.js         Llamadas al backend
      ├─ contexto/                Sesión, carrito y tema
      ├─ componentes/             cliente, administrador, sesión y comunes
      └─ estilos/
```

## Cómo instalarlo

### Requisitos
- Node.js 18 o superior (se recomienda la versión LTS) y npm
- MySQL 8.0.16 o superior (por las restricciones `CHECK`)
- MySQL Workbench (opcional, para ejecutar los scripts)
- Git

### 1. Clonar el repositorio
```
git clone https://github.com/Ximenaar1/PuntoColorWeb.git
cd PuntoColorWeb
```

### 2. Crear la base de datos
Elige **una** de las dos opciones:

- **Base nueva (lo normal):** en MySQL Workbench abre `base-datos/puntocolor.sql` (File → Open SQL Script) y ejecútalo completo. Ya incluye las columnas de entrega, así que **no** debes correr la migración.
- **Base que ya tenías de antes:** ejecuta **una sola vez** `base-datos/migraciones/001_pedido_entrega.sql`. Para comprobarlo: `SHOW COLUMNS FROM pedido;` debe mostrar 9 columnas, entre ellas `tipo_entrega` y `direccion_entrega`.

### 3. Configurar el backend
Copia la plantilla y crea tu propio `.env`:

```
cd backend
copy .env.example .env
```

(En Mac o Linux usa `cp .env.example .env`.)

Abre `backend/.env` y en `DB_PASSWORD` pon la contraseña de **tu** MySQL local. Cada persona usa la suya.

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña_de_mysql
DB_NAME=puntocolor
DB_PORT=3306
PORT=3000
```

> El archivo `.env` está en `.gitignore`. **Nunca lo subas al repositorio.** La contraseña de MySQL no es la misma que la contraseña para entrar a la página.

### 4. Instalar y arrancar el backend
Desde la carpeta `backend`:
```
npm install
node crearAdmin.js
npm start
```
- `node crearAdmin.js` se corre **una sola vez** y **dentro de la carpeta `backend`**. Crea el usuario administrador en tu base e imprime en la terminal el correo y la contraseña temporal. No la compartas en capturas ni en el chat del equipo.
- Con `npm start` debe aparecer: `Servidor Punto Color ejecutándose en http://localhost:3000`.

### 5. Instalar y arrancar el frontend
En otra terminal, desde la carpeta raíz del proyecto:
```
cd frontend
npm install
npm run dev
```
Abre `http://localhost:5173` en el navegador.

> Los usuarios de prueba del archivo `.sql` no pueden iniciar sesión (sus contraseñas no están cifradas con bcrypt). Para probar como administrador usa el que crea `crearAdmin.js`, y para probar como cliente crea una cuenta desde **Registrarme**.

### Fotos para la vista previa del diseño

Al personalizar, el cliente ve su diseño sobre la prenda (`frontend/src/componentes/cliente/VistaPreviaDiseno.jsx`). Si existen, se usan estas fotos:

```
frontend/public/imagenes/productos/vista-previa/<prenda>-frente.png
frontend/public/imagenes/productos/vista-previa/<prenda>-espalda.png
```

`<prenda>` es una de: `playera-peso-completo`, `playera-peso-medio`, `hoodie`, `sudadera`, `gorra`. Para un producto nuevo es su nombre en minúsculas, sin acentos y con guiones (por ejemplo «Taza 11 oz» → `taza-11-oz`). Ese producto también puede tener su foto de catálogo en `frontend/public/imagenes/productos/<prenda>.jpg`, y su diseño se coloca en una zona genérica centrada.

Cómo deben ser:
- PNG con **fondo transparente** (si el fondo es blanco, también se pinta del color de la prenda).
- Prenda **blanca o gris muy claro**, con sus sombras y arrugas naturales: de ahí salen el color de cada variante y las sombras del diseño.
- Vista recta y centrada; frente y espalda con el mismo encuadre.
- Entre 1000 y 1500 px por lado (las más grandes se reducen a 1000 px).
- Si cambias el encuadre, ajusta la zona de impresión en `ZONAS`, dentro de `VistaPreviaDiseno.jsx` (son fracciones de la foto, de 0 a 1).

Si falta la foto de frente se usa la del catálogo tal cual (sin cambiar el color); si tampoco hay, el diseño se muestra sobre una muestra de tela del color elegido.

Mientras falte la foto de espalda se muestra una **«Vista aproximada»**:
- Playeras y sudadera: la foto del frente en espejo (por detrás se ven casi iguales).
- Productos nuevos: «Vista de espalda próximamente».
- Gorras y hoodies: no tienen vista de espalda porque solo llevan diseño al frente (no se usa `<prenda>-espalda.png`). La lista de productos que solo llevan frente está en `backend/reglasProductos.js`; para agregar otro basta con añadirlo ahí y reiniciar el backend.

En cuanto agregues `<prenda>-espalda.png`, se usa esa foto y desaparece la etiqueta.

### Problemas comunes
| Mensaje | Causa | Solución |
|---|---|---|
| `Access denied for user 'root'@'localhost'` | La contraseña de `backend/.env` no coincide con la de tu MySQL | Corrige `DB_PASSWORD` y reinicia el backend |
| `Failed to fetch` en la página | El backend no está corriendo | `npm start` dentro de `backend` |
| `Cannot find module` al correr `crearAdmin.js` | Se corrió desde otra carpeta | Entra a `backend` y vuelve a correrlo |
| «Correo o contraseña incorrectos» con el admin | Todavía no se crea el admin en tu base | `node crearAdmin.js` dentro de `backend` |

## Estado del proyecto

**Funciona**
- Registro e inicio de sesión, catálogo, productos, categorías, variantes e inventario.
- Carrito, entrega (envío o recoger), pedidos con folio y descuento de stock.
- Pagos y cambio de estado de pedidos con las reglas de negocio de arriba.
- Personalización por WhatsApp, panel administrativo y modo oscuro.
- Vista previa 2D del diseño sobre la prenda antes de confirmar el pedido (solo visual).

**En proceso**
- Personalizados y opciones por tipo de producto.
- Validación completa de teléfono y código postal.
- Que el carrito muestre siempre precios y productos actualizados (al generar el pedido el servidor ya usa el precio real).
- Fecha requerida y costo de envío (hoy se muestra "Por calcular").
- Sesiones, roles (el rol Empleado aún no se reconoce en el frontend) y filtros del catálogo.

**Pendiente**
- **Seguridad del backend (prioridad alta):** hoy el servidor no autentica ni autoriza las peticiones. Falta login con token, proteger las rutas de administración y que cada cliente solo vea sus propios pedidos.
- Administración: cambio rápido entre Administrador y Cliente.
- Cotizaciones, archivos de personalización y WhatsApp automático.
- Cancelación de pedidos con devolución de stock, anticipos, reembolsos y auditoría.
- Pruebas automatizadas, copias de seguridad, registro de eventos, PayPal y despliegue.
- Obligar a cambiar la contraseña temporal en el primer inicio de sesión de un usuario creado por el administrador (requiere una columna nueva en `usuario`, en una migración aparte).

## Cómo trabajamos en equipo

- La rama `main` es la principal. La rama `estado-inicial` conserva el código como estaba antes de los arreglos, solo como referencia.
- Cada persona trabaja en **su propia rama** (por ejemplo `personalizados` o `seguridad`) y no escribe directo en `main`.
- Cuando algo está listo y probado, se sube la rama y se junta a `main` con un **Pull Request** que revisa otra persona del equipo.
- Antes de empezar a trabajar: `git pull`.
- Cada cambio al esquema de la base de datos va en un archivo nuevo dentro de `base-datos/migraciones/` (`002_...`, `003_...`), nunca editando una migración ya aplicada.
- No se suben contraseñas, archivos `.env` ni `node_modules`.

## Equipo

- Michelle Saraí Martínez Ceballos
- Jaidy Ximena Álvarez Rocha
- Ángel Mauro García Nuñez

**Materia:** Ingeniería de Software
**Docente:** Dra. Ramona Evelia Chávez
**Institución:** Instituto Tecnológico de Colima
